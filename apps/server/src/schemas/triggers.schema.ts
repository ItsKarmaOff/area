import { IntervalType } from "@repo/types";
import mongoose, { InferSchemaType, Model, Types } from "mongoose";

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

export const Cron = mongoose.model("Cron", CronSchema);
export type ICronSchema = InferSchemaType<typeof CronSchema>;

export const GoogleSchema = new mongoose.Schema({
  email: { type: String, required: true },
  flowId: { type: Types.ObjectId, required: true },
  from: { type: String, required: false },
  to: { type: String, required: false },
  subject: { type: String, required: false },
  message: { type: String, required: false },
});

export const Google = mongoose.model("Google", GoogleSchema);
export type IGoogleSchema = InferSchemaType<typeof GoogleSchema>;
