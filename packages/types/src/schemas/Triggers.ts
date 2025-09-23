import { Types } from "mongoose";
import { TMail } from "../components/Mailing";

export interface INodeCron {
  _id: Types.ObjectId;
  cronValue: string;
  email: string;
}

export interface INodeGoogle extends Partial<TMail> {
  _id: Types.ObjectId;
  email: string;
}
