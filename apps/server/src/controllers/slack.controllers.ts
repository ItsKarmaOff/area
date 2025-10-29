import { Request, Response } from "express";
import * as area_srvc from "../services/areaServices.services";
import * as slack_srvc from "../services/slack.services";
import { Slack } from "../schemas/triggers.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { errorF } from "../utils/send";

export async function subscribe(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) return res.status(400).send("Missing service id.");
  const livo_est_sobre = await area_srvc.findServiceById(id);
  if (!livo_est_sobre) {
    return res.status(400).send("Service doesn't exist.");
  }
  /*   if (livo_est_sobre.expiresIn.getTime() <= Date.now()) {
    try {
      const ress = await slack_srvc.refreshAccessToken(
        livo_est_sobre.refreshToken || ""
      );
      console.log(ress);
      if (!ress.access_token || !ress.refresh_token) {
        return res.status(401).send("No new tokens for microsoft");
      }
      livo_est_sobre = await area_srvc.updateServiceById(id, {
        accessToken: ress.access_token,
        refreshToken: ress.refresh_token,
        expiresIn: new Date(Date.now() + ress.expires_in * 1000),
      });
    } catch (err) {
      return res.status(500).send("Could not refresh tokens for microsoft.");
    }
  } */
  try {
    await slack_srvc.createSubscription(livo_est_sobre);
  } catch (err) {
    // console.log(err);
    return res.status(500).send("Could not subscribe.");
  }
  // TODO
  return res.send("Subscribed to ?");
}

export async function unsubscribe(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) return res.status(400).send("Missing service id.");
  const livo_est_sobre = await area_srvc.findServiceById(id);
  if (!livo_est_sobre) {
    return res.status(400).send("Service doesn't exist.");
  }
  try {
    await slack_srvc.deleteSubscription(livo_est_sobre);
  } catch (err) {
    // TODO
    return res.status(500).send("Could not unsubscribe from ?.");
  }
  // TODO
  return res.send("Unsubscribed from ?.");
}

export async function handleWebhook(req: Request, res: Response) {
  // const validationToken = req.query.validationToken;
  // if (validationToken) {
  //   console.log("Validation token received:", validationToken);
  //   res.status(200).send(validationToken);
  //   return;
  // }
  // const notifications = req.body.value;
  // if (notifications && Array.isArray(notifications)) {
  //   notifications.forEach((notification) => {
  //     console.log("Notification received:", notification);
  //   });
  // } else {
  //   console.log("No notifications received or invalid format.");
  // }
  return res.status(202).send("Webhook received");
}

export async function getSlackNode(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) return res.status(400).send("Missing node id.");

  try {
    const node = await Slack.findById(id);
    if (!node) {
      return res.status(404).send("Slack node not found.");
    }
    return res.json(node);
  } catch (err) {
    return res.status(500).send("Could not get slack node.");
  }
}

export async function getRemoteChannels(req: Request, res: Response) {
  const userId = req.user?._id || req.query.userId;
  try {
    const slackService = await AreaService.findOne({
      userId,
      type: "slack",
    });
    if (!slackService || !slackService.accessToken) {
      return res
        .status(404)
        .send(
          "Slack service not found for user. Please connect your Slack account."
        );
    }

    const accessToken = slackService.accessToken;

    const response = await fetch(
      "https://slack.com/api/conversations.list?types=public_channel,private_channel",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    const data = await response.json();
    if (!data.ok) {
      console.error("Error fetching channels from Slack:", data.error);
      return res.status(500).json(errorF("Error fetching channels from Slack."));
    }
    console.log("Slack channels fetched:", data);
    return res.json(data.channels);
  } catch (err) {
    console.error("Error in getRemoteChannels:", err);
    return res.status(500).json(errorF("Could not get slack channels."));
  }
}

export async function updateSlackNode(req: Request, res: Response) {
  const { id } = req.params;
  const { channel, webhookType } = req.body;

  if (!id) return res.status(400).send("Missing node id.");
  if (!channel || !webhookType) {
    return res.status(400).send("Missing channel or webhookType in body.");
  }

  try {
    const node = await Slack.findByIdAndUpdate(
      id,
      { channel, webhookType },
      { new: true }
    );
    if (!node) {
      return res.status(404).send("Slack node not found.");
    }
    return res.json(node);
  } catch (err) {
    return res.status(500).send("Could not update slack node.");
  }
}
