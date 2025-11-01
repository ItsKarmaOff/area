import { fetchJSON, Methods } from "../fetch";

export class slackServices {
  static async subscribe(serviceId: string) {
    const res = await fetchJSON<unknown>({
      // @TEMP -> Type IsubscribeResponse
      path: `/services/slack_api/${serviceId}/subscribe`,
      method: Methods.GET,
      token: "",
    });
    return res;
  }

  static async getSlackNode(nodeId: string) {
    const res = await fetchJSON({
      path: `/services/slack_api/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
    return res;
  }

  static async getChannels(): Promise<{ id: string; name: string }[]> {
    const res = await fetchJSON<{ id: string; name: string }[]>({
      path: `/services/slack_api/channels/`,
      method: Methods.GET,
      token: "",
    });
    return res;
  }

  static async updateSlackNode(
    nodeId: string,
    data: { channel: string; webhookType: string; message?: string }
  ) {
    const res = await fetchJSON({
      path: `/services/slack_api/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: data,
    });
    return res;
  }
}
