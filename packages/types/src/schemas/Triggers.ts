import { Types } from "mongoose";
import { TMail } from "../components/Mailing";
import { FlowType } from "./Flows";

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
  repository?: string; // Format: "owner/repo"
}

export interface INodeGitlab {
  _id: Types.ObjectId;
  flowId: Types.ObjectId;
  email: string;
  flowType?: FlowType;

  repository?: string;
  issueTitle?: string;
  issueDescription?: string;
}
