import { Client, GatewayIntentBits, Message } from "discord.js";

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

    discordClient.on("ready", () => {
      console.log(`Discord bot logged in as ${discordClient?.user?.tag}`);
    });

    discordClient.on("messageCreate", (message: Message) => {
      if (message.author.bot) return;

      console.log("New Discord message:", {
        author: message.author.username,
        content: message.content,
        channelId: message.channelId,
        guildId: message.guildId,
      });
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
