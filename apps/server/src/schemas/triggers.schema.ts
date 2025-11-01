import {
  INodeCron,
  INodeGoogle,
  IntervalType,
  INodeDiscord,
  INodeNewGithubPush,
  INodeGithubFork,
  INodeGithubCreateIssue,
  INodeGithubRunWorkflow,
  INodeGitlab,
  INodeSlack,
  INodeSpotify,
  GitlabWebhookType,
  FlowType,
} from "@repo/types";
import mongoose, { InferSchemaType, model, Types } from "mongoose";

export const CronSchema = new mongoose.Schema({
  flowId: { type: Types.ObjectId, required: true },
  cronConfig: {
    value: { type: Number, required: true },
    interval: {
      type: String,
      enum: Object.values(IntervalType),
      required: true,
    },
    cronExpression: { type: String, required: true },
  },
  email: { type: String, required: true },
});

export const Cron = model<INodeCron & Document>("Cron", CronSchema);
export type ICronSchema = InferSchemaType<typeof CronSchema>;

export const GoogleSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  from: { type: String, required: false },
  to: { type: String, required: false },
  subject: { type: String, required: false },
  message: { type: String, required: false },
});

export const Google = model<INodeGoogle & Document>("Google", GoogleSchema);
export type IGoogleSchema = InferSchemaType<typeof GoogleSchema>;

export const SlackSchema = new mongoose.Schema({
  flowId: { type: Types.ObjectId, required: true },
  email: { type: String, required: true },
  channel: { type: String, required: false },
  webhookType: { type: String, required: false },
  message: { type: String, required: false },
});

export const Slack = model<INodeSlack & Document>(
  "Slack",
  SlackSchema
);
export type ISlackSchema = InferSchemaType<typeof SlackSchema>;

export const DiscordSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  channelId: { type: String, required: false },
  message: { type: String, required: false },
});

export const Discord = model<INodeDiscord & Document>("Discord", DiscordSchema);
export type IDiscordSchema = InferSchemaType<typeof DiscordSchema>;

export const GithubPushSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  repository: { type: String, required: false }, // Format: "owner/repo"
});

export const GithubPush = model<INodeNewGithubPush & Document>(
  "GithubPush",
  GithubPushSchema
);
export type IGithubPushSchema = InferSchemaType<typeof GithubPushSchema>;

export const GithubForkSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  repository: { type: String, required: false }, // Format: "owner/repo" - source repository to fork
  organization: { type: String, required: false }, // Optional target organization
  name: { type: String, required: false }, // Optional fork repository name
  default_branch_only: { type: Boolean, required: false, default: true },
});

export const GithubFork = model<INodeGithubFork & Document>(
  "GithubFork",
  GithubForkSchema
);
export type IGithubForkSchema = InferSchemaType<typeof GithubForkSchema>;

export const GithubCreateIssueSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  repository: { type: String, required: false }, // Format: "owner/repo"
  title: { type: String, required: false },
  body: { type: String, required: false },
});

export const GithubCreateIssue = model<INodeGithubCreateIssue & Document>(
  "GithubCreateIssue",
  GithubCreateIssueSchema
);
export type IGithubCreateIssueSchema = InferSchemaType<
  typeof GithubCreateIssueSchema
>;

export const GithubRunWorkflowSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  repository: { type: String, required: false }, // Format: "owner/repo"
  workflowId: { type: String, required: false }, // Workflow file name or ID
  ref: { type: String, required: false }, // Branch or tag name
  inputs: { type: mongoose.Schema.Types.Mixed, required: false }, // Workflow inputs as JSON
});

export const GithubRunWorkflow = model<INodeGithubRunWorkflow & Document>(
  "GithubRunWorkflow",
  GithubRunWorkflowSchema
);
export type IGithubRunWorkflowSchema = InferSchemaType<
  typeof GithubRunWorkflowSchema
>;

export const GitlabSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  webhookType: {
    type: String,
    enum: Object.values(GitlabWebhookType),
    required: false,
  },
  repository: { type: String, required: false },
  action: { type: String, required: false },
  status: { type: String, required: false },
  type: { type: String, required: false },
  issueTitle: { type: String, required: false },
  issueDescription: { type: String, required: false },
});

export const Gitlab = model<INodeGitlab & Document>("Gitlab", GitlabSchema);
export type IGitlabSchema = InferSchemaType<typeof GitlabSchema>;

export const SpotifySchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  playlistId: { type: String, required: false },
  trackUri: { type: String, required: false },
});

export const Spotify = model<INodeSpotify & Document>("Spotify", SpotifySchema);
export type ISpotifySchema = InferSchemaType<typeof SpotifySchema>;

export type AnyNodeDocument =
  | INodeCron
  | INodeGoogle
  | INodeSlack
  | INodeDiscord
  | INodeNewGithubPush
  | INodeGithubFork
  | INodeGithubCreateIssue
  | INodeGithubRunWorkflow
  | INodeGitlab
  | INodeSpotify;

export const nodeModelMap: Record<
  FlowType,
  mongoose.Model<AnyNodeDocument & Document>
> = {
  [FlowType.triggerSchedule]: Cron as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.sendGoogleEmail]: Google as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.receiveGoogleEmail]: Google as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventSlackMessage]: Slack as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.newSlackMessage]: Slack as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.newDiscordMessage]: Discord as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.sendDiscordMessage]: Discord as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.newGithubPush]: GithubPush as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.createGithubFork]: GithubFork as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.createGithubIssue]: GithubCreateIssue as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.runGithubWorkflow]: GithubRunWorkflow as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabDeployment]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabIssue]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabJob]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabMergeRequest]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabMilestone]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabNote]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabPipeline]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.newGitlabPush]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabRelease]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabTag]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.eventGitlabWikiPage]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.createGitlabIssue]: Gitlab as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.newSpotifySavedTrack]: Spotify as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
  [FlowType.addSpotifyTrackToPlaylist]: Spotify as unknown as mongoose.Model<
    AnyNodeDocument & Document
  >,
};
