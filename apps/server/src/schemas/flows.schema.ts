import mongoose, { InferSchemaType, Model, Types } from "mongoose";

export interface IEdge {
  _id: number;
  id: string;
  source: string;
  target: string;
}

export interface IFlow {
  _id: Types.ObjectId;
  type: string;
  edges: IEdge[];
  position: { x: number; y: number };
  data: { label: string };
}

export const FlowSchema = new mongoose.Schema({
  type: { type: String, required: true },
  position: {
    x: { type: String, required: true },
    y: { type: String, required: true },
  },
  data: { label: String, required: true },
  edges: [
    {
      id: { type: String },
      source: { type: String },
      target: { type: String },
    },
  ],
});

export const Flow = mongoose.model("Flow", FlowSchema);

export type IFlowSchema = InferSchemaType<typeof FlowSchema>;
