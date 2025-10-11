import { executeFlowFromTrigger } from "./flows.services";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { ServiceType } from "@repo/types";
import axios from "axios";

export interface GitlabCommit {
  id: string;
  message: string;
  author: { name: string; email?: string };
  timestamp: string;
  url: string;
}

export interface GitlabWebhookPayload {
  object_kind: string;
  commits: GitlabCommit[];
  repository?: { name?: string };
  [key: string]: unknown;
}

export async function processGitlabWebhook(payload: GitlabWebhookPayload) {
  if (payload.object_kind !== "push" || !payload.commits) {
    return { message: "Not a push event or no commits found." };
  }

  const commitsInfo = payload.commits.map((commit: GitlabCommit) => ({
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

export async function createGitlabIssue(
  email: string,
  repository: string,
  title: string,
  description: string | undefined
) {
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      throw new Error("User not found");
    }

    const gitlabService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.gitlab,
    });

    if (!gitlabService || !gitlabService.accessToken) {
      throw new Error("No GitLab service found for user");
    }

    const accessToken = gitlabService.accessToken;
    await axios.post(
      `https://gitlab.com/api/v4/projects/${encodeURIComponent(repository)}/issues`,
      {
        title,
        description: description || "",
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    console.log("GitLab issue created!"); //, res.data);
  } catch (error) {
    console.error("Error creating GitLab issue:", error);
    throw new Error("Failed to create GitLab issue");
  }
}
