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
  sendGoogle = "sendGoogle",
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
