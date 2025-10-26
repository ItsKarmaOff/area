import {
  ClientConfig,
  PubSub,
  Message as PubSubMessage,
} from "@google-cloud/pubsub";
import { FlowType, INodeGoogle } from "@repo/types";
import nodemailer from "nodemailer";
import { Flow } from "../schemas/flows.schema";
import { POLL_INTERVAL } from "@repo/actions";
import { AreaService } from "../schemas/areaServices.schema";
import { google } from "googleapis";
import { IGoogleSchema } from "../schemas/triggers.schema";
import { executeFlowFromTrigger } from "./flows.services";
import { Types } from "mongoose";
//TODO: enlever les emojis GPT et traduire en anglais

const pubSubClient = new PubSub({
  projectId: process.env.VITE_PROJECT_ID,
  keyFilename: `${process.cwd()}/area-google_services.json`,
} as ClientConfig & { projectId: string });

const processedMessageIds = new Set<string>();
let lastProcessedHistoryId: string | null = null;

export async function sendGoogleEmail({
  to,
  subject,
  body,
  accessToken,
  refreshToken,
}: {
  to: string;
  subject: string;
  body: string;
  accessToken: string;
  refreshToken: string;
}) {
  try {
    if (!accessToken)
      throw new Error(
        "Access token is required to send email via Gmail OAuth2"
      );
    const clientId = process.env.VITE_GOOGLE_CLIENT_ID;
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: "killian.pluenet@gmail.com",
        clientId: clientId,
        clientSecret: process.env.VITE_GOOGLE_SERVER_SECRET,
        refreshToken: refreshToken,
        accessToken: accessToken,
      },
    });

    await transporter.sendMail({
      from: "killian.pluenet@gmail.com",
      to: to || "killian.pluenet@gmail.com",
      subject: subject || "Test Gmail OAuth2",
      text: body || "Hello depuis Nodemailer via Gmail OAuth2",
    });
    console.log("✅ Email envoyé avec succès");
  } catch (err) {
    throw new Error("Erreur d'envoi de l'email via Gmail OAuth2");
  }
}

async function setupGmailWatch({
  accessToken,
  refreshToken,
}: {
  accessToken: string;
  refreshToken: string;
}) {
  const oAuth2Client = new google.auth.OAuth2(
    process.env.VITE_GOOGLE_CLIENT_ID,
    process.env.VITE_GOOGLE_SERVER_SECRET
  );

  oAuth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

  const res = await gmail.users.watch({
    userId: "me",
    requestBody: {
      topicName: "projects/area-472417/topics/gmail-events",
      labelIds: ["INBOX"],
    },
  });

  return res.data.historyId;
}

async function pullAndProcessMessages({
  subscriptionName,
  accessToken,
  refreshToken,
  googleService,
}: {
  subscriptionName: string;
  accessToken: string;
  refreshToken: string;
  googleService: IGoogleSchema;
}) {
  try {
    const subscription = pubSubClient.subscription(subscriptionName);

    const timeout = 5000;
    let messageCount = 0;

    return new Promise<void>((resolve) => {
      const messageHandler = async (message: PubSubMessage) => {
        try {
          messageCount++;

          const data = message.data ? JSON.parse(message.data.toString()) : {};

          const messageId = message.id;
          const historyId = data.historyId;

          if (processedMessageIds.has(messageId)) {
            message.ack();
            return;
          }

          if (!historyId) {
            message.ack();
            return;
          }

          if (
            lastProcessedHistoryId &&
            Number(historyId) <= Number(lastProcessedHistoryId)
          ) {
            message.ack();
            return;
          }

          const oAuth2Client = new google.auth.OAuth2(
            process.env.VITE_GOOGLE_CLIENT_ID,
            process.env.VITE_GOOGLE_SERVER_SECRET
          );

          oAuth2Client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

          const history = await gmail.users.history.list({
            userId: "me",
            startHistoryId:
              lastProcessedHistoryId || String(Number(historyId) - 1),
            historyTypes: ["messageAdded"],
          });

          let hasNewReceivedMessage = false;

          if (history.data.history) {
            for (const h of history.data.history) {
              if (h.messagesAdded) {
                for (const msgAdded of h.messagesAdded) {
                  const labelIds = msgAdded.message?.labelIds || [];

                  if (
                    labelIds.includes("INBOX") &&
                    !labelIds.includes("SENT")
                  ) {
                    hasNewReceivedMessage = true;
                    console.log(msgAdded.message?.id);
                    break;
                  }
                }
              }
              if (hasNewReceivedMessage) break;
            }
          }

          if (!hasNewReceivedMessage) {
            message.ack();
            return;
          }

          processedMessageIds.add(messageId);
          lastProcessedHistoryId = String(historyId);

          setTimeout(
            () => {
              processedMessageIds.delete(messageId);
            },
            60 * 60 * 1000
          );

          const node: INodeGoogle = {
            _id: new Types.ObjectId(),
            flowId: new Types.ObjectId(),
            email: "",
          };

          await executeFlowFromTrigger(FlowType.receiveGoogleEmail, node, {
            to: googleService.email,
            subject: "Nouveau message Gmail",
            body: "Vous avez reçu un nouveau message Gmail.",
          });

          await executeFlowFromTrigger(FlowType.receiveGoogleEmail, node, {});

          message.ack();
          console.log(`✅ Message ${messageId} traité et supprimé`);
        } catch (error) {
          throw new Error("Erreur lors du traitement du message");
        }
      };

      subscription.on("message", messageHandler);

      setTimeout(() => {
        subscription.removeListener("message", messageHandler);
        console.log(`📭 Pull terminé, ${messageCount} message(s) traité(s)`);
        resolve();
      }, timeout);
    });
  } catch (error) {
    throw new Error("Error pulling messages from Google Pub/Sub");
  }
}

export function startGooglePolling() {
  console.log("Starting Google polling service...");
  pollGoogleJobs();

  setInterval(pollGoogleJobs, POLL_INTERVAL);
}

async function pollGoogleJobs() {
  try {
    const flowsWithGoogle = await Flow.find({
      "nodes.type": FlowType.receiveGoogleEmail,
      isActive: true,
    });

    if (flowsWithGoogle.length === 0) {
      return;
    }

    const googleServices = await AreaService.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: { "user.email": flowsWithGoogle[0].email } },
    ]);

    if (googleServices.length === 0) {
      console.log("Google services not found!");
      return;
    }

    const googleService = googleServices[0];

    if (
      !googleService ||
      !googleService.accessToken ||
      !googleService.refreshToken
    ) {
      console.log("Google service not found");
      return;
    }

    if (!lastProcessedHistoryId) {
      const historyId = await setupGmailWatch({
        accessToken: googleService.accessToken,
        refreshToken: googleService.refreshToken,
      });
      lastProcessedHistoryId = historyId!;
      console.log("Gmail watch enable with historyId:", historyId);
    }

    await pullAndProcessMessages({
      subscriptionName: "receive_emails",
      accessToken: googleService.accessToken,
      refreshToken: googleService.refreshToken,
      googleService,
    });
  } catch (error) {
    console.error("Error with Google polling:", error);
  }
}
