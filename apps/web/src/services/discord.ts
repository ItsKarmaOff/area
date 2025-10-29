import { fetchJSON, Methods } from "./fetch";
import { INodeDiscord } from "@repo/types";

export class discordServices {
  /**
   * Check / subscribe endpoint for a given service id (used by UI subscribe button)
   */
  static async subscribe(serviceId: string) {
    return fetchJSON({
      path: `/services/discord_api/${serviceId}/subscribe`,
      method: Methods.GET,
      token: "",
    });
  }

  /**
   * Send a message to a Discord channel via server
   */
  static async sendMessage(channelId: string, message: string) {
    return fetchJSON({
      path: "/services/discord_api/send-message",
      method: Methods.POST,
      token: "",
      body: { channelId, message },
    });
  }

  /**
   * Get channels (optionally for a specific guild)
   */
  static async getChannels(guildId?: string) {
    const path = guildId
      ? `/services/discord_api/channels?guildId=${encodeURIComponent(guildId)}`
      : "/services/discord_api/channels";

    const res = await fetchJSON<{ channels: any[] }>({
      path,
      method: Methods.GET,
      token: "",
    });

    return res.channels || [];
  }

  /**
   * Get stored node configuration for a Discord node
   */
  static async getDiscordNode(nodeId: string) {
    return fetchJSON<{ success: boolean; node: INodeDiscord }>({
      path: `/services/discord_api/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  /**
   * Update stored node configuration for a Discord node
   */
  static async updateDiscordNode(nodeId: string, node: Partial<INodeDiscord>) {
    return fetchJSON({
      path: `/services/discord_api/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }
}

