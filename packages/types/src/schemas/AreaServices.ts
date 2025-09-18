import { Types } from "mongoose";

export enum ServiceType {
  github = "github",
  google = "google",
  facebook = "facebook",
}

export enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

export interface IAction {
  name: string;
  description: string;
  endpoint: string;
  method: HttpMethod;
  userCanTrigger: boolean;
}

export interface IAreaService {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  type: ServiceType;

  accessToken: string;
  refreshToken: string | null;

  connectedAt: Date;
}
