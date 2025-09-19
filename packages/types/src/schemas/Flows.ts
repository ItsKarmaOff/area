import { Types } from "mongoose";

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
