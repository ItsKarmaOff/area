import { fetchJSON, Methods } from "./fetch";
import { INodeGoogle } from "@repo/types";

export class googleServices {
  static async createGoogleNode(payload: {
    flowId: string;
    email: string;
    from?: string;
    subject?: string;
    to?: string;
  }) {
    return fetchJSON({
      path: "/services/google_api/node",
      method: Methods.POST,
      token: "",
      body: payload,
    });
  }

  static async getGoogleNode(nodeId: string) {
    return fetchJSON<{
      from?: string;
      to?: string;
      subject?: string;
      message?: string;
    }>({
      path: `/services/google_api/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateGoogleNode(nodeId: string, node: {to?: string; subject?: string; message?: string;}) {
    return fetchJSON({
      path: `/services/google_api/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }
}
