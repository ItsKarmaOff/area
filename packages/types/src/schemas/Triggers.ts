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

export type TIntervalType =
  | "seconds"
  | "minutes"
  | "hours"
  | "days"
  | "weeks"
  | "months";

export interface ICronConfig {
  value: number;
  interval: TIntervalType;
  cronExpression: string;
}

export interface INodeCron {
  _id: Types.ObjectId;
  cronConfig: ICronConfig;
  email: string;
}

export interface INodeGoogle extends Partial<TMail> {
  _id: Types.ObjectId;
  email: string;
}
