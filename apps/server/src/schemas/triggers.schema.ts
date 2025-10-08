import {
  INodeCron,
  INodeGoogle,
  IntervalType,
  INodeDiscord,
  INodeNewGithubPush,
  INodeGitlab,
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

export const GithubPush = model<INodeNewGithubPush & Document>("GithubPush", GithubPushSchema);
export type IGithubPushSchema = InferSchemaType<typeof GithubPushSchema>;

export const GitlabSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  repository: { type: String, required: false },
});

export const Gitlab = model<INodeGitlab & Document>("Gitlab", GitlabSchema);
export type IGitlabSchema = InferSchemaType<typeof GitlabSchema>;
