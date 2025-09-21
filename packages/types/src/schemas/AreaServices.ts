import { Types } from "mongoose";

export enum ServiceType {
  google = "google",
  facebook = "facebook",
  discord = "discord",
  microsoft = "microsoft",
  linkedin = "linkedin",
  github = "github",
  gitlab = "gitlab",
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
