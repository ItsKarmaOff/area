import {
  ActionType,
  FlowType,
  HttpMethod,
  IAction,
  ServiceType,
} from "@repo/types";
import {
  GitCommitVertical,
  Goal,
  Mail,
  MessageSquare,
  Send,
} from "lucide-react";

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

export const discordActions: IAction[] = [
  {
    service: ServiceType.discord,
    id: FlowType.newDiscordMessage,
    title: "DISCORD - New message received",
    description: "triggered when a new message is posted in a channel",
    endpoint: `/discord/webhook`,
    method: HttpMethod.POST,
    icon: MessageSquare,
    type: ActionType.action,
  },
  {
    service: ServiceType.discord,
    id: FlowType.sendDiscordMessage,
    title: "DISCORD - Send message",
    description: "send a message to a Discord channel",
    endpoint: `/discord/send-message`,
    method: HttpMethod.POST,
    icon: Send,
    type: ActionType.reaction,
  },
];

export const githubActions: IAction[] = [
  {
    service: ServiceType.github,
    id: FlowType.newGithubPush,
    title: "GITHUB - New push event",
    description: "triggered when a new push is made to a repository",
    endpoint: `/github/events`,
    method: HttpMethod.POST,
    icon: GitCommitVertical,
    type: ActionType.action,
  },
];

export const gitlabActions: IAction[] = [
  {
    service: ServiceType.gitlab,
    id: FlowType.newGitlabPush,
    title: "GITLAB - New push",
    description: "triggered when a new push is made to a GitLab repository",
    endpoint: `/gitlab/webhook/push`,
    method: HttpMethod.POST,
    icon: GitCommitVertical,
    type: ActionType.action,
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.newGitlabIssue,
    title: "GITLAB - New issue",
    description: "triggered when a new issue is created in a GitLab repository",
    endpoint: `/gitlab/webhook/issue`,
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.action,
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.createGitlabIssue,
    title: "GITLAB - Create Issue",
    description: "Create an issue on a GitLab repository",
    endpoint: `/gitlab/create-issue`,
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.reaction,
  },
];

export const actions: IAction[] = [
  ...googleActions,
  ...microsoftActions,
  ...discordActions,
  ...githubActions,
  ...gitlabActions,
];
