import { ICronConfig, INodeCron } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export class cronServices {
  static async getCronNode(cronId: string): Promise<INodeCron> {
    const response = await fetchJSON({
      method: Methods.GET,
      path: `/triggers/cron/${cronId}`,
      token: "",
    });
    return response;
  }

  static async updateCronNode(cronId: string, body: ICronConfig) {
    const response = await fetchJSON({
      method: Methods.PUT,
      path: `/triggers/cron/${cronId}`,
      token: "",
      body: body,
    });
    return response;
  }
}
