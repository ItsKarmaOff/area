import mongoose, { InferSchemaType, Model, Types } from "mongoose";

export const FlowSchema = new mongoose.Schema({
  type: { type: String, required: true },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  data: {
    label: { type: String, required: true },
  },
  edges: [
    {
      id: { type: String },
      source: { type: String },
      target: { type: String },
    },
  ],
  email: { type: String, required: true },
});

export const Flow = mongoose.model("Flow", FlowSchema);

export type IFlowSchema = InferSchemaType<typeof FlowSchema>;
