import {
  FlowType,
  HttpMethod,
  IAction,
  ServiceType,
  ActionType,
} from "@repo/types";
import {
  MousePointer,
  X,
  Globe,
  Webhook,
  Mail,
  Clock,
  Database,
  Play,
} from "lucide-react";
import React from "react";

export const googleActions: IAction[] = [
  {
    service: ServiceType.google,
    id: FlowType.sendGoogle,
    title: "GMAIL - Send Email",
    description: "send mail with gmail",
    endpoint: `https://gmail.googleapis.com/upload/gmail/v1/users/{userId}/messages/send`,
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.reaction,
  },
];

export const microsoftActions: IAction[] = [
  {
    service: ServiceType.microsoft,
    id: FlowType.newOutlookMail,
    title: "OUTLOOK - New email received",
    description: "triggered when new email is received",
    endpoint: `TODO`,
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.action,
  },
];

export const actions: IAction[] = [...googleActions, ...microsoftActions];
