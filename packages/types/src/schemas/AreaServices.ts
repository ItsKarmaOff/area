import { Types } from "mongoose";
import { FlowType } from "./Flows";
import React from "react";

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

export enum ActionType {
  action, // can't be triggered
  reaction, // can be triggered
  both,
}

export interface IAction {
  service: ServiceType;
  id: FlowType;
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  endpoint: string;
  method: HttpMethod;
  type: ActionType;
}

export interface IAreaService {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  type: ServiceType;

  accessToken: string;
  refreshToken: string | null;

  connectedAt: Date;
  expiresIn: Date;
  subscriptionIds: { key: string; value: string }[];
}
