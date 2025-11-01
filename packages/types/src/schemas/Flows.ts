import { Types } from "mongoose";

export interface IEdge {
  _id?: Types.ObjectId;
  source: string;
  target: string;
}

export interface INodePosition {
  x: number;
  y: number;
}

export interface INodeExecutionError {
  message: string;
  timestamp: Date;
  errorType: "network" | "validation" | "auth" | "api" | "unknown" | "skipped";
  httpStatus?: number;
  retryCount?: number;
}

export interface INodes {
  _id: Types.ObjectId;
  nodeId: Types.ObjectId;
  type: string;
  label: string;
  position: INodePosition;
  lastExecutionError?: INodeExecutionError | null;
}

export interface IFlow {
  _id: Types.ObjectId;
  edges: IEdge[];
  nodes: INodes[];
  email: string;
  name: string;
  isActive: boolean;
}

export enum FlowType {
  /* Trigger Nodes */
  triggerSchedule = "triggerSchedule",
  /* Google Nodes */
  sendGoogleEmail = "sendGoogleEmail",
  receiveGoogleEmail = "receiveGoogleEmail",
  /* Slack Nodes */
  eventSlackMessage = "eventSlackMessage",
  newSlackMessage = "newSlackMessage",
  /* Discord Nodes */
  newDiscordMessage = "newDiscordMessage",
  sendDiscordMessage = "sendDiscordMessage",
  /* GitHub Nodes */
  newGithubPush = "newGithubPush",
  createGithubFork = "createGithubFork",
  createGithubIssue = "createGithubIssue",
  runGithubWorkflow = "runGithubWorkflow",
  /* GitLab Nodes */
  eventGitlabDeployment = "eventGitlabDeployment",
  eventGitlabIssue = "eventGitlabIssue",
  eventGitlabJob = "eventGitlabJob",
  eventGitlabMergeRequest = "eventGitlabMergeRequest",
  eventGitlabMilestone = "eventGitlabMilestone",
  eventGitlabNote = "eventGitlabNote",
  eventGitlabPipeline = "eventGitlabPipeline",
  newGitlabPush = "newGitlabPush",
  eventGitlabRelease = "eventGitlabRelease",
  eventGitlabTag = "eventGitlabTag",
  eventGitlabWikiPage = "eventGitlabWikiPage",
  createGitlabIssue = "createGitlabIssue",
  /* Spotify Nodes */
  newSpotifySavedTrack = "newSpotifySavedTrack",
  addSpotifyTrackToPlaylist = "addSpotifyTrackToPlaylist",
}

export interface IFlowVariables {
  // Global
  triggered_at?: string;

  // Depending on the trigger

  id?: number; // eventGitlabDeployment, eventGitlabIssue, eventGitlabMergeRequest, eventGitlabMilestone, eventGitlabPipeline, eventGitlabRelease
  title?: string; // eventGitlabDeployment, eventGitlabIssue, eventGitlabJob, eventGitlabMergeRequest, eventGitlabMilestone, eventGitlabPipeline, eventGitlabRelease, eventGitlabWikiPage
  description?: string; // eventGitlabIssue, eventGitlabMergeRequest, eventGitlabMilestone, eventGitlabRelease
  state?: string; // eventGitlabIssue, eventGitlabMergeRequest, eventGitlabMilestone
  status?: string; // eventGitlabDeployment, eventGitlabJob, eventGitlabMergeRequest, eventGitlabPipeline
  action?: string; // eventGitlabIssue, eventGitlabMergeRequest, eventGitlabMilestone, eventGitlabNote, eventGitlabJob, eventGitlabRelease, eventGitlabWikiPage
  type?: string; // eventGitlabNote
  url?: string; // eventGitlabDeployment, eventGitlabIssue, eventGitlabMergeRequest, eventGitlabNote, eventGitlabPipeline, eventGitlabRelease, eventGitlabWikiPage
  retries?: number; // eventGitlabJob
  track_uri?: string;
  source?: string; // eventGitlabMergeRequest, eventGitlabPipeline
  target?: string; // eventGitlabMergeRequest
  stages?: string[]; // eventGitlabPipeline
  labels?: {
    title: string;
  }[]; // eventGitlabMergeRequest
  assignees?: {
    name: string;
    username: string;
  }[]; // eventGitlabMergeRequest
  reviewers?: {
    name: string;
    username: string;
  }[]; // eventGitlabMergeRequest
  tag?: string; // eventGitlabRelease, eventGitlabTag

  created_at?: string; // eventGitlabJob, eventGitlabMergeRequest, eventGitlabMilestone, eventGitlabNote, eventGitlabPipeline, eventGitlabRelease
  updated_at?: string; // eventGitlabMergeRequest, eventGitlabMilestone, eventGitlabNote
  started_at?: string; // eventGitlabJob
  finished_at?: string; // eventGitlabJob, eventGitlabPipeline
  released_at?: string; // eventGitlabRelease
  duration?: number; // eventGitlabJob, eventGitlabPipeline
  start_date?: string; // eventGitlabMilestone
  due_date?: string; // eventGitlabMilestone

  author?: string; // newDiscordMessage, newGithubPush
  author_username?: string; // newDiscordMessage
  content?: string; // newDiscordMessage, eventGitlabNote, eventGitlabWikiPage
  server?: string; // newDiscordMessage
  channel?: string; // newDiscordMessage
  message?: string; // eventGitlabTag, eventGitlabWikiPage

  repository?: string; // GitHub (all) and GitLab (all)

  commits?: {
    // newGitlabPush
    id: string;
    message: string;
    author: { name: string; email?: string };
    timestamp: string;
    url: string;
  }[];
  commits_count?: number; // newGitlabPush

  to?: string; // receiveGoogleEmail
  subject?: string; // receiveGoogleEmail
  body?: string; // receiveGoogleEmail
}
