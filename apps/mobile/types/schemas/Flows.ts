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
}

export enum FlowType {
  triggerSchedule = 'triggerSchedule',
  sendGoogle = 'sendGoogle',
  newOutlookMail = 'newOutlookMail',
  newDiscordMessage = 'newDiscordMessage',
  sendDiscordMessage = 'sendDiscordMessage',
  newGithubPush = 'newGithubPush',
  newGitlabPush = 'newGitlabPush',
  newGitlabIssue = 'newGitlabIssue',
  createGitlabIssue = 'createGitlabIssue',
}
