import { Client, GatewayIntentBits, Message } from "discord.js";
import { executeFlowFromTrigger } from "./flows.services";
import { FlowType, INodeDiscord } from "@repo/types";
import { Types } from "mongoose";

let discordClient: Client | null = null;

export async function setupDiscordBot() {
  if (discordClient) {
    console.log("Discord bot already running");
    return discordClient;
  }

  const botToken = process.env.DISCORD_BOT_TOKEN;

  if (!botToken) {
    console.error("DISCORD_BOT_TOKEN not found in environment variables");
    return null;
  }

  try {
    discordClient = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
      ],
    });

    discordClient.on("clientReady", () => {
      console.log(`Discord bot logged in as ${discordClient?.user?.tag}`);
    });

    discordClient.on("messageCreate", async (message: Message) => {
      if (message.author.bot) return;

      console.log("New Discord message:", {
        author: message.author.globalName,
        author_username: message.author.username,
        content: message.content,
        channelId: message.channelId,
        guildId: message.guildId,
      });

      let guildName: string | null  = message.guildId;
      let channelName: string | null = message.channelId;

      try {
        if (message.guildId && discordClient) {
          const guild = await discordClient.guilds.fetch(message.guildId);
          if (guild && "name" in guild) {
            guildName = guild.name;
          }
        }

        if (message.channelId && discordClient) {
          const channel = await discordClient.channels.fetch(message.channelId);
          if (channel && "name" in channel) {
            channelName = channel.name;
          }
        }
      } catch (err) {
        console.warn("Could not fetch guild or channel info:", err);
      }

      try {
        const node: INodeDiscord = {
          _id: new Types.ObjectId(),
          flowId: new Types.ObjectId(),
          email: "",
        };
        await executeFlowFromTrigger(FlowType.newDiscordMessage, node, {
          author: message.author.globalName ?? undefined,
          author_username: message.author.username,
          content: message.content,
          guild: guildName ?? undefined,
          channel: channelName ?? undefined,
        });
      } catch (error) {
        console.error("Error triggering workflows:", error);
      }
    });

    discordClient.on("error", (error) => {
      console.error("Discord bot error:", error);
    });

    await discordClient.login(botToken);
    return discordClient;
  } catch (error) {
    console.error("Failed to setup Discord bot:", error);
    discordClient = null;
    return null;
  }
}

export function getDiscordClient() {
  return discordClient;
}

export async function shutdownDiscordBot() {
  if (discordClient) {
    await discordClient.destroy();
    discordClient = null;
    console.log("Discord bot shut down");
  }
}

export async function stopDiscordBot() {
  if (discordClient) {
    await discordClient.destroy();
    discordClient = null;
    console.log("Discord bot stopped");
  }
}

export async function sendDiscordMessage(channelId: string, message: string) {
  const client = getDiscordClient();

  if (!client || !client.isReady()) {
    throw new Error("Discord bot is not ready");
  }

  try {
    const channel = await client.channels.fetch(channelId);

    if (!channel) {
      throw new Error(`Channel ${channelId} not found`);
    }

    if (!channel.isTextBased()) {
      throw new Error(`Channel ${channelId} is not a text channel`);
    }

    if (!("send" in channel)) {
      throw new Error(`Channel ${channelId} does not support sending messages`);
    }

    await channel.send(message);
    console.log(`Message sent to channel ${channelId}: ${message}`);

    return { success: true };
  } catch (error) {
    console.error("Error sending Discord message:", error);
    throw error;
  }
}

export async function getDiscordChannels(guildId?: string) {
  const client = getDiscordClient();

  if (!client || !client.isReady()) {
    throw new Error("Discord bot is not ready");
  }

  try {
    const channels: Array<{ id: string; name: string; type: string }> = [];

    if (guildId) {
      const guild = await client.guilds.fetch(guildId);
      const guildChannels = await guild.channels.fetch();

      guildChannels.forEach((channel) => {
        if (channel && channel.isTextBased()) {
          channels.push({
            id: channel.id,
            name: channel.name,
            type: channel.type.toString(),
          });
        }
      });
    } else {
      client.guilds.cache.forEach((guild) => {
        guild.channels.cache.forEach((channel) => {
          if (channel.isTextBased()) {
            channels.push({
              id: channel.id,
              name: `${guild.name} > ${channel.name}`,
              type: channel.type.toString(),
            });
          }
        });
      });
    }

    return channels;
  } catch (error) {
    console.error("Error fetching Discord channels:", error);
    throw error;
  }
}
