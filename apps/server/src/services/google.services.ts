import { PubSub } from "@google-cloud/pubsub";
import { FlowType } from "@repo/types";
import nodemailer from "nodemailer";
import { Flow } from "../schemas/flows.schema";
import { POLL_INTERVAL } from "@repo/actions";
import { AreaService } from "../schemas/areaServices.schema";
import { google } from "googleapis";

interface MessageHandler {
  (message: Message): Promise<void>;
}

interface Message {
  ack(): void;
}

const pubSubClient = new PubSub({
  projectId: process.env.VITE_PROJECT_ID,
  keyFilename: `${process.cwd()}/area-google_services.json`,
});

async function publishMessage(topicNameOrId: string, data: string) {
  const dataBuffer = Buffer.from(data);

  const topic = pubSubClient.topic(topicNameOrId);
  try {
    const messageId = await topic.publishMessage({ data: dataBuffer });
    console.log(`Message ${messageId} published.`);
  } catch (error) {
    console.error(
      `Received error while publishing: ${(error as Error).message}`
    );
    process.exitCode = 1;
  }
}

export async function sendGoogleEmail({
  accessToken,
  refreshToken,
}: {
  accessToken: string;
  refreshToken: string;
}) {
  try {
    if (!accessToken) return;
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

    const info = await transporter.sendMail({
      from: "killian.pluenet@gmail.com",
      to: "killian.pluenet@gmail.com",
      subject: "Test Gmail OAuth2",
      text: "Hello depuis Nodemailer via Gmail OAuth2",
    });
    await publishMessage("gmail-events", "send_email");
    console.log("Email envoyé:", info.messageId);
  } catch (err) {
    console.error("Erreur d'envoi:", err);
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

export async function listenGoogleMessage({
  subscriptionName,
  accessToken,
  refreshToken,
}: {
  subscriptionName: string;
  accessToken: string;
  refreshToken: string;
}) {
  const historyId = await setupGmailWatch({ accessToken, refreshToken });
  console.log("✅ Gmail watch activé avec historyId:", historyId);

  const subscription = pubSubClient.subscription(subscriptionName);

  const messageHandler: MessageHandler = async (message: Message) => {
    await sendGoogleEmail({ accessToken, refreshToken });
    message.ack();
  };

  subscription.on("message", messageHandler);
  console.log(`Listen: ${subscriptionName}`);
}

export function startGooglePolling() {
  console.log("Starting Google polling service...");
  pollGoogleJobs();

  setInterval(pollGoogleJobs, POLL_INTERVAL);
}

async function pollGoogleJobs() {
  const flowsWithGoogle = await Flow.find({
    "nodes.type": FlowType.receiveGoogleEmail,
    isActive: true,
  });
  console.log("flowsWithGoogle: ", flowsWithGoogle);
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

  await listenGoogleMessage({
    subscriptionName: "receive_emails",
    accessToken: googleService.accessToken,
    refreshToken: googleService.refreshToken,
  });

  console.log(
    `Found ${flowsWithGoogle.length} active flow(s) with Google trigger`
  );
}
