import { Types } from "mongoose";

export interface IEdge {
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
  email: string;
}
