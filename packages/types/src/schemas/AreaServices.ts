import { Types } from "mongoose";

export enum ServiceType {
  gmail = "gmail",
  facebook = "facebook",
  discord = "discord",
  linkedin = "linkedin",
}

export enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

export interface IAction {
  service: ServiceType;
  name: string;
  description: string;
  endpoint: string;
  method: HttpMethod;
  canBeTriggered: boolean;
}

export interface IAreaService {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  type: ServiceType;

  accessToken: string;
  refreshToken: string | null;

  connectedAt: Date;
}
