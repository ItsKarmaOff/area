import mongoose from "mongoose";
import { IEdge, IFlow, IFlowPosition } from "@repo/types";
import { Flow, IFlowSchema } from "../schemas/flows.schema";

export async function findAllFlows(): Promise<IFlow[] | null> {
  return Flow.find();
}

export async function findFlowsById(id: string): Promise<IFlow | null> {
  return Flow.findById(id);
}

export async function findFlowsByUserEmail(
  email: string
): Promise<IFlow[] | null> {
  return Flow.find({ email });
}

export async function createFlow(body: IFlow): Promise<IFlowSchema | null> {
  return Flow.create(body);
}

export async function deleteFlow(id: string): Promise<IFlowSchema | null> {
  return Flow.findOneAndDelete({ _id: id });
}

export async function updateFlowsEdges(
  flowId: string,
  email: string,
  edges: IEdge[]
): Promise<IFlow | null> {
  return Flow.findOneAndUpdate(
    { _id: flowId, email },
    { $set: { edges } },
    { new: true }
  );
}

export async function upsertFlowEdge(
  flowId: string,
  email: string,
  edge: IEdge
) {
  const r1 = await Flow.updateOne(
    { _id: flowId, email, "edges.id": edge._id },
    { $set: { "edges.$": edge } }
  );
  if (r1.modifiedCount > 0) return Flow.findById(flowId);

  const r2 = await Flow.updateOne(
    { _id: flowId, email, "edges.id": { $ne: edge._id } },
    { $push: { edges: edge } }
  );
  if (r2.modifiedCount > 0) return Flow.findById(flowId);

  return null;
}

export async function updateFlowPosition(
  flowId: string,
  email: string,
  position: IFlowPosition
) {
  const updatedFlow = await Flow.findOneAndUpdate(
    {
      _id: flowId,
      email,
    },
    { position }
  );
  return updatedFlow;
}

export async function removeFlowEdge(
  flowId: string,
  email: string,
  edgeId: string
) {
  const r = await Flow.updateOne(
    { _id: flowId, email },
    { $pull: { edges: { id: edgeId } } }
  );
  if (r.modifiedCount > 0) return Flow.findById(flowId);
  return null;
}

// export async function findFlowsByEdgeSourceAndTargetId(id: string): Promise<IFlow | null> {
//   return Flow.find({edges: [{}]});
// }
