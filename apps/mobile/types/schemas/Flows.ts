import { Types } from 'mongoose';

export interface IEdge {
  _id: Types.ObjectId;
  source: string;
  target: string;
}

export interface INodePosition {
  x: number;
  y: number;
}

export interface INodes {
  _id: Types.ObjectId;
  nodeId: Types.ObjectId;
  type: string;
  label: string;
  position: INodePosition;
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
  triggerSchedule = 'triggerSchedule',
  sendGoogleEmail = 'sendGoogleEmail',
  receiveGoogleEmail = 'receiveGoogleEmail',
  newOutlookMail = 'newOutlookMail',
  newDiscordMessage = 'newDiscordMessage',
  sendDiscordMessage = 'sendDiscordMessage',
  newGithubPush = 'newGithubPush',
  createGithubFork = 'createGithubFork',
  createGithubIssue = 'createGithubIssue',
  runGithubWorkflow = 'runGithubWorkflow',
  newGitlabPush = 'newGitlabPush',
  newGitlabIssue = 'newGitlabIssue',
  createGitlabIssue = 'createGitlabIssue',
}
