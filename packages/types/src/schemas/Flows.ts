import { Types } from "mongoose";

export interface IEdge {
  _id: Types.ObjectId;
  source: string;
  target: string;
}

export interface IFlowPosition {
  x: number;
  y: number;
}

export interface IFlow {
  _id: Types.ObjectId;
  type: string;
  edges: IEdge[];
  position: IFlowPosition;
  data: { label: string };
  email: string;
}
