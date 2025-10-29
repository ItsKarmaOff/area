import { Types } from "mongoose";
import { FlowType } from "./Flows";
import React from "react";

export enum ServiceType {
  area = "area",
  google = "google",
  x = "x",
  discord = "discord",
  microsoft = "microsoft",
  linkedin = "linkedin",
  github = "github",
  gitlab = "gitlab",
  spotify = "spotify",
}

export const ServiceNames: Record<ServiceType, string> = {
  [ServiceType.area]: "Area",
  [ServiceType.google]: "Google",
  [ServiceType.x]: "X",
  [ServiceType.discord]: "Discord",
  [ServiceType.microsoft]: "Microsoft",
  [ServiceType.linkedin]: "LinkedIn",
  [ServiceType.github]: "GitHub",
  [ServiceType.gitlab]: "GitLab",
  [ServiceType.spotify]: "Spotify",
};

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
  method: HttpMethod;
  type: ActionType;
  variables: string[];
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
