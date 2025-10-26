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

export interface GitlabWebhookPayload {
  id: number;
  object_kind: string;
  project: { path_with_namespace: string };
  status?: string;
  action?: string;
  deployable_id?: number;
  deployable_url?: string;
  retries_count?: number;
  build_name?: string;
  build_status?: string;
  build_created_at?: string;
  build_started_at?: string;
  build_finished_at?: string;
  build_duration?: number;
  commit_title?: string;
  name?: string;
  description?: string;
  tag?: string;
  url?: string;
  created_at?: string;
  released_at?: string;
  message?: string;
  ref?: string;
  commits?: GitlabCommit[];
  object_attributes?: {
    iid?: number;
    name?: string;
    title?: string;
    description?: string;
    state?: string;
    status?: string;
    action?: string;
    url?: string;
    source?: string;
    target_branch?: string;
    source_branch?: string;
    created_at?: string;
    updated_at?: string;
    finished_at?: string;
    duration?: number;
    stages?: string[];
    merge_status?: string;
    detailed_merge_status?: string;
    due_date?: string;
    start_date?: string;
    noteable_type?: string;
    note?: string;
    content?: string;
    message?: string;
  };
  labels?: {
    title: string;
  }[];
  assignees?: {
    name: string;
    username: string;
  }[];
  reviewers?: {
    name: string;
    username: string;
  }[];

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
  //console.log("Payload:", payload);

  switch (type) {
    case "deployment": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        status: payload.status,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabDeployment, node, {
        repository: payload.project.path_with_namespace,
        status: payload.status,
        id: payload.deployable_id,
        url: payload.deployable_url,
        title: payload.commit_title,
      });
      break;
    }

    case "issue": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        action: payload.object_attributes?.action,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabIssue, node, {
        repository: payload.project.path_with_namespace,
        id: payload.object_attributes?.iid,
        title: payload.object_attributes?.title,
        description: payload.object_attributes?.description,
        state: payload.object_attributes?.state,
        action: payload.object_attributes?.action,
        url: payload.object_attributes?.url,
      });
      break;
    }

    case "job": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        status: payload.build_status,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabJob, node, {
        repository: payload.project.path_with_namespace,
        status: payload.build_status,
        title: payload.build_name,
        retries: payload.retries_count,
        created_at: payload.build_created_at,
        started_at: payload.build_started_at,
        finished_at: payload.build_finished_at,
        duration: payload.build_duration,
      });
      break;
    }

    case "merge_request": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        action: payload.object_attributes?.action,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabMergeRequest, node, {
        repository: payload.project.path_with_namespace,
        action: payload.object_attributes?.action,
        id: payload.object_attributes?.iid,
        title: payload.object_attributes?.title,
        description: payload.object_attributes?.description,
        url: payload.object_attributes?.url,
        state: payload.object_attributes?.state,
        source: payload.object_attributes?.source_branch,
        target: payload.object_attributes?.target_branch,
        created_at: payload.object_attributes?.created_at,
        updated_at: payload.object_attributes?.updated_at,
        status: payload.object_attributes?.detailed_merge_status,
        labels: payload.labels,
        assignees: payload.assignees,
        reviewers: payload.reviewers,
      });
      break;
    }

    case "milestone": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        action: payload.action,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabMilestone, node, {
        repository: payload.project.path_with_namespace,
        action: payload.action,
        id: payload.object_attributes?.iid,
        title: payload.object_attributes?.title,
        description: payload.object_attributes?.description,
        state: payload.object_attributes?.state,
        created_at: payload.object_attributes?.created_at,
        updated_at: payload.object_attributes?.updated_at,
        start_date: payload.object_attributes?.start_date,
        due_date: payload.object_attributes?.due_date,
      });
      break;
    }

    case "note": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        type: payload.object_attributes?.noteable_type,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabNote, node, {
        repository: payload.project.path_with_namespace,
        type: payload.object_attributes?.noteable_type,
        content: payload.object_attributes?.note,
        action: payload.object_attributes?.action,
        url: payload.object_attributes?.url,
        updated_at: payload.object_attributes?.updated_at,
        created_at: payload.object_attributes?.created_at,
      });
      break;
    }

    case "pipeline": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        status: payload.object_attributes?.status,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabPipeline, node, {
        repository: payload.project.path_with_namespace,
        status: payload.object_attributes?.status,
        url: payload.object_attributes?.url,
        title: payload.object_attributes?.name,
        id: payload.object_attributes?.iid,
        source: payload.object_attributes?.source,
        stages: payload.object_attributes?.stages,
        created_at: payload.object_attributes?.created_at,
        finished_at: payload.object_attributes?.finished_at,
        duration: payload.object_attributes?.duration,
      });
      break;
    }

    case "push": {
      const commitsInfo = payload.commits?.map((commit: GitlabCommit) => ({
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
      await executeFlowFromTrigger(FlowType.newGitlabPush, node, {
        repository: payload.project.path_with_namespace,
        commits: commitsInfo,
        commits_count: payload.commits?.length,
      });
      break;
    }

    case "release": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        action: payload.action,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabRelease, node, {
        repository: payload.project.path_with_namespace,
        action: payload.action,
        id: payload.id,
        title: payload.name,
        description: payload.description,
        tag: payload.tag,
        url: payload.url,
        created_at: payload.created_at,
        released_at: payload.released_at,
      });
      break;
    }

    case "tag": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabTag, node, {
        repository: payload.project.path_with_namespace,
        tag: payload.ref,
        message: payload.message,
      });
      break;
    }

    case "wiki_page": {
      const node: INodeGitlab = {
        _id: new Types.ObjectId(),
        flowId: new Types.ObjectId(),
        email: "",
        repository: payload.project.path_with_namespace,
        action: payload.object_attributes?.action,
      };
      await executeFlowFromTrigger(FlowType.eventGitlabWikiPage, node, {
        repository: payload.project.path_with_namespace,
        action: payload.object_attributes?.action,
        title: payload.object_attributes?.title,
        url: payload.object_attributes?.url,
        content: payload.object_attributes?.content,
        message: payload.object_attributes?.message,
      });
      break;
    }

    default: {
      break;
    }
  }
  return payload;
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
