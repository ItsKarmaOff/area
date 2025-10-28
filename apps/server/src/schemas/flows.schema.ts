import { FlowType, IFlow } from "@repo/types";
import mongoose, { InferSchemaType, model, Types } from "mongoose";

const NodeExecutionErrorSchema = new mongoose.Schema(
  {
    message: { type: String, required: true },
    timestamp: { type: Date, required: true },
    errorType: {
      type: String,
      enum: ["network", "validation", "auth", "api", "unknown", "skipped"],
      required: true,
    },
    httpStatus: { type: Number },
    retryCount: { type: Number, default: 0 },
  },
  { _id: false }
);

export const FlowSchema = new mongoose.Schema({
  edges: [
    {
      source: { type: String, required: true },
      target: { type: String, required: true },
    },
  ],
  nodes: [
    {
      type: {
        type: String,
        enum: Object.values(FlowType),
        required: true,
      },
      label: { type: String, required: true },
      nodeId: { type: Types.ObjectId, required: true },
      position: {
        x: { type: Number, required: true },
        y: { type: Number, required: true },
      },
      lastExecutionError: { type: NodeExecutionErrorSchema, default: null },
    },
  ],
  email: { type: String, required: true },
  name: { type: String, required: true },
  isActive: { type: Boolean, required: true, default: true },
});

export const Flow = model<IFlow & Document>("Flow", FlowSchema);

export type IFlowSchema = InferSchemaType<typeof FlowSchema>;
