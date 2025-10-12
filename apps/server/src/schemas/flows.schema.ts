import { FlowType, IFlow } from "@repo/types";
import mongoose, { InferSchemaType, model, Types } from "mongoose";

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
    },
  ],
  email: { type: String, required: true },
  name: { type: String, required: true },
  isActive: { type: Boolean, required: true, default: true },
});

export const Flow = model<IFlow & Document>("Flow", FlowSchema);

export type IFlowSchema = InferSchemaType<typeof FlowSchema>;
