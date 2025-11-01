import { fetchJSON, Methods } from "../fetch";

export class githubServices {
  static async getGithubPushNode(nodeId: string) {
    return fetchJSON<{ success: boolean; repository?: string }>({
      path: `/services/github_api/newPush/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateGithubPushNode(
    nodeId: string,
    node: { repository?: string }
  ) {
    return fetchJSON({
      path: `/services/github_api/newPush/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }

  static async getGithubForkNode(nodeId: string) {
    return fetchJSON<{
      success: boolean;
      repository?: string;
      organization?: string;
      name?: string;
      default_branch_only?: boolean;
    }>({
      path: `/services/github_api/fork/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateGithubForkNode(
    nodeId: string,
    node: {
      repository?: string;
      organization?: string;
      name?: string;
      default_branch_only?: boolean;
    }
  ) {
    return fetchJSON({
      path: `/services/github_api/fork/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }

  static async getGithubCreateIssueNode(nodeId: string) {
    return fetchJSON<{
      success: boolean;
      repository?: string;
      title?: string;
      body?: string;
    }>({
      path: `/services/github_api/createIssue/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateGithubCreateIssueNode(
    nodeId: string,
    node: { repository?: string; title?: string; body?: string }
  ) {
    return fetchJSON({
      path: `/services/github_api/createIssue/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }

  static async getGithubRunWorkflowNode(nodeId: string) {
    return fetchJSON<{
      success: boolean;
      repository?: string;
      workflowId?: string;
      ref?: string;
      inputs?: Record<string, string | number | boolean>;
    }>({
      path: `/services/github_api/runWorkflow/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateGithubRunWorkflowNode(
    nodeId: string,
    node: {
      repository?: string;
      workflowId?: string;
      ref?: string;
      inputs?: Record<string, string | number | boolean>;
    }
  ) {
    return fetchJSON({
      path: `/services/github_api/runWorkflow/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }

  static async listWorkflows(repository: string) {
    const res = await fetchJSON<{ success: boolean; data?: unknown }>({
      path: `/services/github_api/workflows?repository=${encodeURIComponent(repository)}`,
      method: Methods.GET,
      token: "",
    });
    return res.data || [];
  }
}
