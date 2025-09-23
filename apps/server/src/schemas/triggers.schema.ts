import mongoose, { InferSchemaType, Model, Types } from "mongoose";

export const CronSchema = new mongoose.Schema({
  cronValue: { type: String, required: true },
});

export const Cron = mongoose.model("Cron", CronSchema);
export type ICronSchema = InferSchemaType<typeof CronSchema>;

export const GoogleSchema = new mongoose.Schema({
  email: { type: String, required: false },
  subject: { type: String, required: false },
  content: { type: String, required: false },
});

export const Google = mongoose.model("Google", GoogleSchema);
export type IGoogleSchema = InferSchemaType<typeof GoogleSchema>;
