import { fetchJSON, Methods } from "../fetch";
import { INodeGitlab } from "@repo/types";

export class gitlabServices {
  static async getGitlabNode(nodeId: string) {
    return fetchJSON<{ success: boolean; node: INodeGitlab }>({
      path: `/services/gitlab_api/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateGitlabNode(
    nodeId: string,
    node: {
      repository?: string;
      action?: string;
      status?: string;
      type?: string;
      issueTitle?: string;
      issueDescription?: string;
      webhookType?: string;
    }
  ) {
    return fetchJSON({
      path: `/services/gitlab_api/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }

  static async getRepositories() {
    const res = await fetchJSON<{ success: boolean; repositories: string[] }>({
      path: "/services/gitlab_api/repositories",
      method: Methods.GET,
      token: "",
    });
    return res.repositories || [];
  }
}
