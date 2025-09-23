import mongoose, { InferSchemaType, Model, Types } from "mongoose";

export const CronSchema = new mongoose.Schema({
  cronValue: { type: String, required: true },
});

export const Cron = mongoose.model("Cron", CronSchema);
export type ICronSchema = InferSchemaType<typeof CronSchema>;

export const GoogleSchema = new mongoose.Schema({
  email: { type: String, required: true },
  subject: { type: String, required: true },
  content: { type: String, required: true },
});

export const Google = mongoose.model("Google", GoogleSchema);
export type IGoogleSchema = InferSchemaType<typeof GoogleSchema>;
