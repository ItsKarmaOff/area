import { Types } from 'mongoose';
import { TMail } from '../components/Mailing';

export enum IntervalType {
  seconds = 'seconds',
  minutes = 'minutes',
  hours = 'hours',
  days = 'days',
  weeks = 'weeks',
  months = 'months',
}

export interface ICronConfig {
  value: number;
  interval: IntervalType;
  cronExpression: string;
  triggeredAt: string;
}

export interface INodeCron {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;

  cronConfig?: ICronConfig;
}

export interface INodeGoogle extends Partial<TMail> {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;
}

export interface INodeMicrosoft {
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
  repository?: string;
  organization?: string;
  name?: string;
  default_branch_only?: boolean;
}

export interface INodeGithubCreateIssue extends INodeGithub {
  repository?: string;
  title?: string;
  issueBody?: string;
}

export interface INodeGithubRunWorkflow extends INodeGithub {
  repository?: string;
  workflowId?: string;
  ref?: string;
  inputs?: Record<string, string | number | boolean>;
}

export enum GitlabWebhookType {
  'push',
  'issue',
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
