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
  newGitlabPush = "newGitlabPush",
  newGitlabIssue = "newGitlabIssue",
  createGitlabIssue = "createGitlabIssue",
}

export interface IFlowVariables {
  // Global
  triggered_at?: string;

  // Depending on the trigger

  author?: string; // Discord and GitHub
  author_username?: string; // Discord
  content?: string; // Discord
  server?: string; // Discord
  channel?: string; // Discord

  repository?: string; // GitHub and GitLab

  commits?: {
    // GitLab
    id: string;
    message: string;
    author: { name: string; email?: string };
    timestamp: string;
    url: string;
  }[];

  issue_id?: number; // GitLab
  issue_title?: string; // GitLab
  issue_description?: string; // GitLab
  issue_state?: string; // GitLab
  issue_action?: string; // GitLab
  issue_url?: string; // GitLab

  to?: string;
  subject?: string;
  body?: string;
}
