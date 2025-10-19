import {
  ActionType,
  FlowType,
  HttpMethod,
  IAction,
  ServiceType,
} from "@repo/types";
import {
  GitFork,
  GitCommitVertical,
  Goal,
  Mail,
  MessageSquare,
  Send,
  Clock,
  Play,
} from "lucide-react";

export const POLL_INTERVAL = 30000; // 30 seconds

export const triggerActions: IAction[] = [
  {
    service: ServiceType.area,
    id: FlowType.triggerSchedule,
    title: "SCHEDULE - Trigger at interval",
    description: "run at a specific time or interval (cron)",
    method: HttpMethod.POST,
    icon: Clock,
    type: ActionType.action,
  },
];

export const googleActions: IAction[] = [
  {
    service: ServiceType.google,
    id: FlowType.sendGoogle,
    title: "GMAIL - Send Email",
    description: "send mail with gmail",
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
    method: HttpMethod.POST,
    icon: MessageSquare,
    type: ActionType.action,
  },
  {
    service: ServiceType.discord,
    id: FlowType.sendDiscordMessage,
    title: "DISCORD - Send message",
    description: "send a message to a Discord channel",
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
    description: "triggered when a new push is made to a GitHub repository",
    method: HttpMethod.POST,
    icon: GitCommitVertical,
    type: ActionType.action,
  },
  {
    service: ServiceType.github,
    id: FlowType.createGithubFork,
    title: "GITHUB - Create fork",
    description:
      "create a fork of a GitHub repository into your account or organization",
    method: HttpMethod.POST,
    icon: GitFork,
    type: ActionType.reaction,
  },
  {
    service: ServiceType.github,
    id: FlowType.createGithubIssue,
    title: "GITHUB - Create issue",
    description: "create an issue on a GitHub repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.reaction,
  },
  {
    service: ServiceType.github,
    id: FlowType.runGithubWorkflow,
    title: "GITHUB - Run workflow",
    description: "trigger a workflow dispatch event on a GitHub repository",
    method: HttpMethod.POST,
    icon: Play,
    type: ActionType.reaction,
  },
];

export const gitlabActions: IAction[] = [
  {
    service: ServiceType.gitlab,
    id: FlowType.newGitlabPush,
    title: "GITLAB - New push",
    description: "triggered when a new push is made to a GitLab repository",
    method: HttpMethod.POST,
    icon: GitCommitVertical,
    type: ActionType.action,
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.newGitlabIssue,
    title: "GITLAB - New issue",
    description: "triggered when a new issue is created in a GitLab repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.action,
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.createGitlabIssue,
    title: "GITLAB - Create Issue",
    description: "create an issue on a GitLab repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.reaction,
  },
];

export const actions: IAction[] = [
  ...triggerActions,
  ...googleActions,
  ...microsoftActions,
  ...discordActions,
  ...githubActions,
  ...gitlabActions,
];
