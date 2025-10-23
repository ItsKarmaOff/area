import { Types } from "mongoose";

export interface IEdge {
  _id: Types.ObjectId;
  source: string;
  target: string;
}

export interface INodePosition {
  x: number;
  y: number;
}

export interface INodeExecutionError {
  message: string;
  timestamp: Date;
  errorType: "network" | "validation" | "auth" | "api" | "unknown";
  httpStatus?: number;
  retryCount?: number;
}

export interface INodes {
  _id: Types.ObjectId;
  nodeId: Types.ObjectId;
  type: string;
  label: string;
  position: INodePosition;
  lastExecutionError?: INodeExecutionError | null;
}

export interface IFlow {
  _id: Types.ObjectId;
  edges: IEdge[];
  nodes: INodes[];
  email: string;
  name: string;
  isActive: boolean;
}

export enum FlowType {
  /* Trigger Nodes */
  triggerSchedule = "triggerSchedule",
  /* Google Nodes */
  sendGoogleEmail = "sendGoogleEmail",
  receiveGoogleEmail = "receiveGoogleEmail",
  /* Microsoft Nodes */
  newOutlookMail = "newOutlookMail",
  /* Discord Nodes */
  newDiscordMessage = "newDiscordMessage",
  sendDiscordMessage = "sendDiscordMessage",
  /* GitHub Nodes */
  newGithubPush = "newGithubPush",
  createGithubFork = "createGithubFork",
  createGithubIssue = "createGithubIssue",
  runGithubWorkflow = "runGithubWorkflow",
  /* GitLab Nodes */
  eventGitlabDeployment = "eventGitlabDeployment",
  eventGitlabIssue = "eventGitlabIssue",
  eventGitlabJob = "eventGitlabJob",
  eventGitlabMergeRequest = "eventGitlabMergeRequest",
  eventGitlabMilestone = "eventGitlabMilestone",
  eventGitlabNote = "eventGitlabNote",
  eventGitlabPipeline = "eventGitlabPipeline",
  newGitlabPush = "newGitlabPush",
  eventGitlabRelease = "eventGitlabRelease",
  eventGitlabTag = "eventGitlabTag",
  eventGitlabWikiPage = "eventGitlabWikiPage",
  createGitlabIssue = "createGitlabIssue",
}

export interface IFlowVariables {
  // Global
  triggered_at?: string;

  // Depending on the trigger

  id?: number; // eventGitlabIssue,
  title?: string; // eventGitlabIssue,
  description?: string; // eventGitlabIssue,
  state?: string; // eventGitlabIssue,
  action?: string; // eventGitlabIssue,
  url?: string; // eventGitlabIssue,

  author?: string; // newDiscordMessage, newGithubPush
  author_username?: string; // newDiscordMessage
  content?: string; // newDiscordMessage
  server?: string; // newDiscordMessage
  channel?: string; // newDiscordMessage

  repository?: string; // GitHub (all) and GitLab (all)

  commits?: {
    // newGitlabPush
    id: string;
    message: string;
    author: { name: string; email?: string };
    timestamp: string;
    url: string;
  }[];

  to?: string; // receiveGoogleEmail
  subject?: string; // receiveGoogleEmail
  body?: string; // receiveGoogleEmail
}
