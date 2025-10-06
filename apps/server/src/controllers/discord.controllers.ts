import { Request, Response } from "express";
import { errorF } from "../utils/send";
import * as area_srvc from "../services/areaServices.services";
import { getDiscordClient } from "../services/discord.services";

export async function subscribeToDiscordEvents(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).send("Missing service id.");
  }

  const service = await area_srvc.findServiceById(id);
  if (!service) {
    return res.status(400).send("Service doesn't exist.");
  }

  try {
    const client = getDiscordClient();

    if (!client) {
      return res.status(500).json(errorF("Discord bot not initialized"));
    }

    if (!client.isReady()) {
      return res.status(503).json(errorF("Discord bot not ready yet"));
    }

    return res.json({
      success: true,
      message: "Discord bot is listening for messages",
      guilds: client.guilds.cache.size,
    });
  } catch (error) {
    console.error("Error checking Discord bot status:", error);
    return res.status(500).json(errorF("Failed to check Discord bot status"));
  }
}

export async function handleDiscordWebhook(req: Request, res: Response) {
  try {
    const { type, data } = req.body;

    console.log("Discord webhook received:", { type, data });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error handling Discord webhook:", error);
    return res.status(500).json(errorF("Failed to process Discord webhook"));
  }
}
