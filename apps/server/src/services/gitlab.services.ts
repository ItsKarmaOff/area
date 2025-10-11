import { executeFlowFromTrigger } from "./flows.services";

export async function processGitlabWebhook(payload: any) {
  if (payload.object_kind !== "push" || !payload.commits) {
    return { message: "Not a push event or no commits found." };
  }

  const commitsInfo = payload.commits.map((commit: any) => ({
    id: commit.id,
    message: commit.message,
    author: commit.author,
    timestamp: commit.timestamp,
    url: commit.url,
  }));
  await executeFlowFromTrigger("newGitlabPush", payload);

  console.log("New GitLab commit:", commitsInfo);
  return { repository: payload.repository?.name, commits: commitsInfo };
}