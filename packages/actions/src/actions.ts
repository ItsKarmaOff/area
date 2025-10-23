import {
  ActionType,
  FlowType,
  HttpMethod,
  IAction,
  ServiceType,
} from "@repo/types";
import {
  BookOpen,
  Clock,
  GitCommitVertical,
  GitFork,
  GitPullRequest,
  Goal,
  Mail,
  MessageSquare,
  Play,
  Rocket,
  Send,
  Tag,
} from "lucide-react";

export const POLL_INTERVAL = 30000; // 30 seconds

export const triggerActions: IAction[] = [
  {
    service: ServiceType.area,
    id: FlowType.triggerSchedule,
    title: "SCHEDULE - Trigger at interval",
    description: "Run at a specific time or interval (cron)",
    method: HttpMethod.POST,
    icon: Clock,
    type: ActionType.action,
    variables: ["triggered_at"],
  },
];

export const sendGoogleActions: IAction[] = [
  {
    service: ServiceType.google,
    id: FlowType.sendGoogleEmail,
    title: "GMAIL - Send Email",
    description: "Send mail with gmail",
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.reaction,
    variables: [],
  },
];

export const receiveGoogleActions: IAction[] = [
  {
    service: ServiceType.google,
    id: FlowType.receiveGoogleEmail,
    title: "GMAIL - Receive Email",
    description: "Receive mail with gmail",
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.action,
    variables: ["triggered_at"],
  },
];

export const microsoftActions: IAction[] = [
  {
    service: ServiceType.microsoft,
    id: FlowType.newOutlookMail,
    title: "OUTLOOK - New email received",
    description: "Triggered when new email is received",
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.action,
    variables: ["triggered_at"],
  },
];

export const discordActions: IAction[] = [
  {
    service: ServiceType.discord,
    id: FlowType.newDiscordMessage,
    title: "DISCORD - New message received",
    description: "Triggered when a new message is posted in a channel",
    method: HttpMethod.POST,
    icon: MessageSquare,
    type: ActionType.action,
    variables: [
      "triggered_at",
      "author",
      "author_username",
      "content",
      "server",
      "channel",
    ],
  },
  {
    service: ServiceType.discord,
    id: FlowType.sendDiscordMessage,
    title: "DISCORD - Send message",
    description: "Send a message to a Discord channel",
    method: HttpMethod.POST,
    icon: Send,
    type: ActionType.reaction,
    variables: [],
  },
];

export const githubActions: IAction[] = [
  {
    service: ServiceType.github,
    id: FlowType.newGithubPush,
    title: "GITHUB - New push event",
    description: "Triggered when a new push is made to a GitHub repository",
    method: HttpMethod.POST,
    icon: GitCommitVertical,
    type: ActionType.action,
    variables: ["triggered_at", "repository", "author"],
  },
  {
    service: ServiceType.github,
    id: FlowType.createGithubFork,
    title: "GITHUB - Create fork",
    description:
      "Create a fork of a GitHub repository into your account or organization",
    method: HttpMethod.POST,
    icon: GitFork,
    type: ActionType.reaction,
    variables: [],
  },
  {
    service: ServiceType.github,
    id: FlowType.createGithubIssue,
    title: "GITHUB - Create issue",
    description: "Create an issue on a GitHub repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.reaction,
    variables: [],
  },
  {
    service: ServiceType.github,
    id: FlowType.runGithubWorkflow,
    title: "GITHUB - Run workflow",
    description: "Trigger a workflow dispatch event on a GitHub repository",
    method: HttpMethod.POST,
    icon: Play,
    type: ActionType.reaction,
    variables: [],
  },
];

export const gitlabActions: IAction[] = [
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabDeployment,
    title: "GITLAB - Deployment event",
    description:
      "Triggered when a deployment event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Rocket,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabIssue,
    title: "GITLAB - Issue event",
    description: "Triggered when an issue event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.action,
    variables: [
      "triggered_at",
      "repository",
      "id",
      "title",
      "description",
      "state",
      "action",
    ],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabJob,
    title: "GITLAB - Job event",
    description: "Triggered when a job event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Play,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabMergeRequest,
    title: "GITLAB - Merge Request event",
    description:
      "Triggered when a merge request event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: GitPullRequest,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabMilestone,
    title: "GITLAB - Milestone event",
    description:
      "Triggered when a milestone event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabNote,
    title: "GITLAB - Note event",
    description: "Triggered when a note event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: MessageSquare,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabPipeline,
    title: "GITLAB - Pipeline event",
    description:
      "Triggered when a pipeline event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Play,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.newGitlabPush,
    title: "GITLAB - New push",
    description: "Triggered when a new push is made to a GitLab repository",
    method: HttpMethod.POST,
    icon: GitCommitVertical,
    type: ActionType.action,
    variables: ["triggered_at", "repository", "commits"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabRelease,
    title: "GITLAB - Release event",
    description: "Triggered when a release event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Rocket,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabTag,
    title: "GITLAB - Tag event",
    description:
      "Triggered when a tag event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: Tag,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.eventGitlabWikiPage,
    title: "GITLAB - Wiki page event",
    description:
      "Triggered when a wiki page event occurs in a GitLab repository",
    method: HttpMethod.POST,
    icon: BookOpen,
    type: ActionType.action,
    variables: ["triggered_at", "repository"],
  },
  {
    service: ServiceType.gitlab,
    id: FlowType.createGitlabIssue,
    title: "GITLAB - Create Issue",
    description: "create an issue on a GitLab repository",
    method: HttpMethod.POST,
    icon: Goal,
    type: ActionType.reaction,
    variables: [],
  },
];

export const actions: IAction[] = [
  ...triggerActions,
  ...sendGoogleActions,
  ...receiveGoogleActions,
  ...microsoftActions,
  ...discordActions,
  ...githubActions,
  ...gitlabActions,
];
