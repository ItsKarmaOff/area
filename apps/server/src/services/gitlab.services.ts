import { executeFlowFromTrigger } from "./flows.services";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import {
  ServiceType,
  GitlabWebhookType,
  FlowType,
  INodeGitlab,
} from "@repo/types";
import axios from "axios";
import { Types } from "mongoose";

/* GitLab Webhook */

export interface GitlabCommit {
  id: string;
  message: string;
  author: { name: string; email?: string };
  timestamp: string;
  url: string;
}

export interface GitlabIssue {
  iid: number;
  title: string;
  description: string;
  state: string;
  action: string;
  url: string;
}

export interface GitlabWebhookPayload {
  object_kind: string;
  project: { path_with_namespace: string };
  commits?: GitlabCommit[];
  object_attributes?: GitlabIssue;
  [key: string]: unknown;
}

export async function processGitlabWebhook(
  type: string,
  payload: GitlabWebhookPayload
) {
  if (!Object.values(GitlabWebhookType).includes(type)) {
    throw new Error(`Unsupported GitLab event type: ${type}`);
  }

  console.log("New GitLab event detected:", type);
  console.log("Payload:", payload);

  if (type === "push") {
    if (!payload.commits) {
      throw new Error("No commits found in push event payload");
    }

    const commitsInfo = payload.commits.map((commit: GitlabCommit) => ({
      id: commit.id,
      message: commit.message,
      author: commit.author,
      timestamp: commit.timestamp,
      url: commit.url,
    }));

    const node: INodeGitlab = {
      _id: new Types.ObjectId(),
      flowId: new Types.ObjectId(),
      email: "",
      repository: payload.project.path_with_namespace,
    };
    console.log("commitsInfo", commitsInfo);
    await executeFlowFromTrigger(FlowType.newGitlabPush, node, {
      repository: payload.project.path_with_namespace,
      commits: commitsInfo,
    });
    return {
      repository: payload.project.path_with_namespace,
      commits: commitsInfo,
    };
  } else if (type === "issue") {
    if (!payload.object_attributes) {
      throw new Error("No issue data found in issue event payload");
    }

    const node: INodeGitlab = {
      _id: new Types.ObjectId(),
      flowId: new Types.ObjectId(),
      email: "",
      repository: payload.project.path_with_namespace,
    };
    await executeFlowFromTrigger(FlowType.newGitlabIssue, node, {
      repository: payload.project.path_with_namespace,
      issue_id: payload.object_attributes.iid,
      issue_title: payload.object_attributes.title,
      issue_description: payload.object_attributes.description,
      issue_state: payload.object_attributes.state,
      issue_action: payload.object_attributes.action,
      issue_url: payload.object_attributes.url,
    });
    return {
      repository: payload.project.path_with_namespace,
      issue: payload.object_attributes,
    };
  } else {
    return { repository: payload.project };
  }
}

/* GitLab reactions */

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
