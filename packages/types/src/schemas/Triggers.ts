import { Types } from "mongoose";

export interface INodeCron {
  _id: Types.ObjectId;
  cronValue: string;
}

export interface INodeGoogle {
  _id: Types.ObjectId;
  email: string;
  subject: string;
  content: string;
}
