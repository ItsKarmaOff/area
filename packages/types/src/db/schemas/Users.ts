import { Types } from "mongoose";

export enum UserRole {
  basic = "basic",
  admin = "admin",
  premium = "premium",
}

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  services: Types.ObjectId[];
}
