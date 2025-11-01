import { FlowType, IAreaService, INodeGitlab, INodeSlack } from "@repo/types";
import qs from "querystring";
import { Slack } from "../schemas/triggers.schema";
import { executeFlowFromTrigger } from "./flows.services";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { Types } from "mongoose";

export async function refreshAccessToken(refreshToken: string) {
  const url = `https://login.microsoftonline.com/common/oauth2/v2.0/token`;
  const body = {
    client_id: process.env.VITE_MICROSOFT_CLIENT_ID,
    client_secret: process.env.VITE_MICROSOFT_CLIENT_SECRET_VALUE,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    scope: [
      "openid",
      "profile",
      "email",
      "offline_access",
      "User.Read",
      "Mail.Read",
      "Mail.ReadWrite",
    ].join(" "),
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: qs.stringify(body),
  });
  return response.json();
}

export async function createSubscription(service: IAreaService | null) {
  if (!service) {
    console.log("Service error, won't create a subscription.");
    return;
  }

  // try {

  // } catch (err) {
  //   console.error("Error creating subscription:", err);
  //   throw err;
  // }
}

export async function deleteSubscription(service: IAreaService | null) {
  if (!service) {
    console.log("Service error, won't delete a subscription.");
    return;
  }
  return;
}

interface SlackWebhookEvent {
  type: string;
  channel: string;
  text?: string;
  user?: string;
  bot_id?: string;
  bot_profile?: unknown;
  subtype?: string;
}

export async function processSlackWebhook(event: SlackWebhookEvent) {
  console.log("Processing Slack webhook event:", event.type);

  const channelId = event.channel;
  const eventType = event.type;

  if (!channelId || !eventType) {
    console.log("Missing channel or event type");
    return { success: false, message: "Missing channel or event type" };
  }

  if (event.bot_id || event.bot_profile) {
    console.log("Ignoring bot message");
    return { success: true, message: "Bot message ignored" };
  }

  // mmapping slack events
  let webhookType = "";
  if (eventType === "message" && !event.subtype) {
    webhookType = FlowType.eventSlackMessage;
  }

  if (!webhookType) {
    console.log(`Unhandled Slack event type: ${eventType}`);
    return { success: false, message: "Unhandled event type" };
  }

  console.log(
    `Looking for Slack nodes: channel=${channelId}, webhookType=${webhookType}`
  );

  const node: INodeSlack = {
    _id: new Types.ObjectId(),
    flowId: new Types.ObjectId(),
    email: "",
    channel: channelId,
    webhookType: webhookType,
  };

  // Find nodes matching the channel ID and webhook type
  const matchingNodes = await Slack.find({
    channel: channelId,
    webhookType: webhookType,
  });

  if (matchingNodes.length === 0) {
    console.log(`No matching Slack nodes found for channel ID: ${channelId}`);
    return { success: true, message: "No matching nodes" };
  }

  const matchingNode = matchingNodes[0];
  try {
    const user = await User.findOne({ email: matchingNode.email });
    if (!user) {
      throw new Error("User not found");
    }

    const slackService = await AreaService.findOne({
      userId: user._id,
      type: "slack",
    });

    if (!slackService || !slackService.accessToken) {
      throw new Error("Slack service not found or not authenticated");
    }

    const user_name = await fetch(
      `https://slack.com/api/users.info?user=${event.user}`,
      {
        headers: {
          Authorization: `Bearer ${slackService.accessToken}`,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => data.user?.real_name || "unknown user");

    const channel_name = await fetch(
      `https://slack.com/api/conversations.info?channel=${event.channel}`,
      {
        headers: {
          Authorization: `Bearer ${slackService.accessToken}`,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => data.channel?.name || "unknown channel");

    await executeFlowFromTrigger(FlowType.eventSlackMessage, node, {
      channel: channel_name,
      content: event.text || "",
      author: user_name,
    });

    console.log(`Successfully processed Slack event for node ${node._id}`);
  } catch (error) {
    console.error(`Error processing Slack event for node ${node._id}:`, error);
  }

  return {
    success: true,
  };
}

export async function sendSlackMessage(
  email: string,
  channelId: string,
  message: string
) {
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      throw new Error("User not found");
    }

    const slackService = await AreaService.findOne({
      userId: user._id,
      type: "slack",
    });

    if (!slackService || !slackService.accessToken) {
      throw new Error("Slack service not found or not authenticated");
    }

    const accessToken = slackService.accessToken;

    // Send the message directly using the channel ID
    const response = await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        channel: channelId,
        text: message,
      }),
    });

    const data = await response.json();

    if (!data.ok) {
      throw new Error(`Failed to send message: ${data.error}`);
    }

    console.log(`Slack message sent to channel ${channelId}: ${message}`);
    return { success: true };
  } catch (error) {
    console.error("Error sending Slack message:", error);
    throw error;
  }
}
