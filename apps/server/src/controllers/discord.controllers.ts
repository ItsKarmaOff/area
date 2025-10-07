import { Request, Response } from "express";
import { errorF } from "../utils/send";
import * as area_srvc from "../services/areaServices.services";
import { getDiscordClient } from "../services/discord.services";
import {
  sendDiscordMessage,
  getDiscordChannels,
} from "../services/discord.services";
import { Discord } from "../schemas/triggers.schema";
import mongoose from "mongoose";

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

export async function sendMessage(req: Request, res: Response) {
  try {
    const { channelId, message } = req.body;

    if (!channelId || !message) {
      return res.status(400).json(errorF("channelId and message are required"));
    }

    await sendDiscordMessage(channelId, message);

    return res.json({ success: true, message: "Message sent successfully" });
  } catch (error) {
    console.error("Error in sendMessage:", error);
    return res.status(500).json(errorF("Failed to send Discord message"));
  }
}

export async function getChannels(req: Request, res: Response) {
  try {
    const { guildId } = req.query;

    const channels = await getDiscordChannels(guildId as string | undefined);

    return res.json({ channels });
  } catch (error) {
    console.error("Error in getChannels:", error);
    return res.status(500).json(errorF("Failed to fetch Discord channels"));
  }
}

export async function getNodeDiscord(req: Request, res: Response) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json(errorF("Invalid node ID"));
  }

  try {
    const node = await Discord.findById(id);

    if (!node) {
      return res.status(404).json(errorF("Discord node not found"));
    }

    return res.json(node);
  } catch (error) {
    console.error("Error fetching Discord node:", error);
    return res.status(500).json(errorF("Failed to fetch Discord node"));
  }
}

export async function updateNodeDiscord(req: Request, res: Response) {
  const { id } = req.params;
  const { channelId, message } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json(errorF("Invalid node ID"));
  }

  try {
    const updated = await Discord.findByIdAndUpdate(
      id,
      { channelId, message },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json(errorF("Discord node not found"));
    }

    return res.json(updated);
  } catch (error) {
    console.error("Error updating Discord node:", error);
    return res.status(500).json(errorF("Failed to update Discord node"));
  }
}
