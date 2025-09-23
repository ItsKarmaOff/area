import mongoose from "mongoose";
import { IEdge, IFlow, INodePosition, INodes } from "@repo/types";
import { Flow, IFlowSchema } from "../schemas/flows.schema";
import { Cron, Google } from "../schemas/triggers.schema";

export async function findAllFlows(): Promise<IFlow[] | null> {
  return Flow.find();
}

export async function findFlowsByEmail(email: string): Promise<IFlow[] | null> {
  return Flow.find({ email });
}

export async function findFlowsById(
  id: string,
  email: string
): Promise<IFlow | null> {
  // faudra rename par findFlow pas findFlows
  return Flow.findOne({ _id: id, email });
}

export async function findFlowNodeById(
  id: string,
  email: string,
  nodeId: string
): Promise<IFlow | null> {
  // faudra rename par findFlow pas findFlows
  return Flow.findOne({ _id: id, email, "node.id": nodeId });
}

export async function findFlowsByUserEmail(
  email: string
): Promise<IFlow[] | null> {
  return Flow.find({ email });
}

export async function createFlow(body: IFlow): Promise<IFlowSchema | null> {
  return Flow.create(body);
}

export async function createNewNode(
  id: string,
  email: string,
  body: INodes
): Promise<any> {
  try {
    console.log("body: ", body);
    return Flow.findOneAndUpdate(
      { _id: id, email },
      { $push: { nodes: body } },
      { new: true }
    );
  } catch (e) {
    console.log("e: ", e);
  }
}

export async function deleteFlow(id: string): Promise<IFlowSchema | null> {
  return Flow.findOneAndDelete({ _id: id });
}

async function cleanupSpecializedData(
  nodeType: string,
  nodeId: string
): Promise<void> {
  console.log("cleanup nodeId: ", nodeId);
  const cleanupMap = {
    triggerSchedule: async () => await Cron.findOneAndDelete({ _id: nodeId }),
    triggerGoogle: async () => await Google.findOneAndDelete({ _id: nodeId }),
  };
  const cleanupFn = cleanupMap[nodeType as keyof typeof cleanupMap];
  if (cleanupFn) {
    await cleanupFn();
  }
}

export async function deleteNode(
  flowId: string,
  email: string,
  nodeId: string
): Promise<IFlowSchema | null> {
  try {
    const flow = await Flow.findOne({ _id: flowId, email });
    if (!flow) return null;

    const nodeToDelete = flow.nodes.find(
      (node) => node._id?.toString() === nodeId
    );
    if (!nodeToDelete) return null;
    await cleanupSpecializedData(
      nodeToDelete.type,
      String(nodeToDelete.nodeId)
    );

    return Flow.findOneAndUpdate(
      { _id: flowId, email },
      {
        $pull: {
          nodes: { _id: nodeId },
          edges: { $or: [{ source: nodeId }, { target: nodeId }] },
        },
      },
      { new: true }
    );
  } catch (error) {
    console.error("Error deleting node:", error);
    return null;
  }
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
  console.log("edge: ", edge);
  const { _id, ...restEdge } = edge;
  const r1 = await Flow.updateOne(
    { _id: flowId, email, "edges.id": edge._id },
    { $set: { "edges.$": restEdge } }
  );
  if (r1.modifiedCount > 0) return Flow.findById(flowId);
  console.log("there");
  const r2 = await Flow.updateOne(
    { _id: flowId, email },
    { $push: { edges: restEdge } }
  );
  if (r2.modifiedCount > 0) return Flow.findById(flowId);

  return null;
}

export async function updateFlowPosition(
  flowId: string,
  email: string,
  body: { position: INodePosition; nodeId: string }
) {
  const updatedFlow = await Flow.findOneAndUpdate(
    {
      _id: flowId,
      email,
      "nodes._id": body.nodeId,
    },
    { $set: { "nodes.$.position": body.position } }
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
