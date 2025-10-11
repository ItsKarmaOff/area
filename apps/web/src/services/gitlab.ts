import { fetchJSON, Methods } from "./fetch";

export class gitlabServices {
  static async getRepositories() {
    const res = await fetchJSON<{ success: boolean; repositories: string[] }>({
      path: "/services/gitlab_api/repositories",
      method: Methods.GET,
      token: "",
    });
    return res.repositories || [];
  }
}

