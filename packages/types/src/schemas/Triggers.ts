import { Types } from "mongoose";
import { TMail } from "../components/Mailing";

export enum IntervalType {
  seconds = "seconds",
  minutes = "minutes",
  hours = "hours",
  days = "days",
  weeks = "weeks",
  months = "months",
}

export interface ICronConfig {
  value: number;
  interval: IntervalType;
  cronExpression: string;
}

export interface INodeCron {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  cronConfig: ICronConfig;
  email: string;
}

export interface INodeGoogle extends Partial<TMail> {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;
}

export interface INodeDiscord {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;
  channelId?: string;
  message?: string;
}

export interface INodeGithub {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;
}

export interface INodeNewGithubPush extends INodeGithub {
  repository?: string; // Format: "owner/repo"
}

export interface INodeGithubFork extends INodeGithub {
  repository?: string; // Format: "owner/repo" - source repository to fork
  organization?: string; // Optional target organization
  name?: string; // Optional fork repository name
  default_branch_only?: boolean;
}

export interface INodeGithubCreateIssue extends INodeGithub {
  repository?: string; // Format: "owner/repo"
  title?: string;
  body?: string;
}

export enum GitlabWebhookType {
  "push",
  "issue",
}

export interface INodeGitlab {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;

  webhookType?: GitlabWebhookType;
  repository?: string;
  issueTitle?: string;
  issueDescription?: string;
}
