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

export interface INodeSlack {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;

  channel?: string;
  webhookType?: string;
  message?: string;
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

export interface INodeGithubRunWorkflow extends INodeGithub {
  repository?: string; // Format: "owner/repo"
  workflowId?: string; // Workflow file name or ID
  ref?: string; // Branch or tag name to run the workflow on
  inputs?: Record<string, string | number | boolean>; // Optional workflow inputs
}

export enum GitlabWebhookType {
  'deployment',
  'issue',
  'job',
  'merge_request',
  'milestone',
  'note',
  'pipeline',
  'push',
  'release',
  'tag',
  'wiki_page',
}
// Not implemented yet : confidential_issues_events, confidential_note_events, feature_flag_events, emoji_events, resource_access_token_events, vulnerability_events, repository_update_events

export interface INodeGitlab {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;

  webhookType?: GitlabWebhookType;
  repository?: string;
  action?: string;
  status?: string;
  type?: string;
  issueTitle?: string;
  issueDescription?: string;
}

export interface INodeSpotify {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;

  playlistId?: string;
  trackUri?: string;
}
