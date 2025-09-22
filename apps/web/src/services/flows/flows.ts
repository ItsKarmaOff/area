import { IEdge, IFlow, INodePosition, INodes } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export async function getFlow(): Promise<IFlow> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows/${"68d12fa3875b3aef574be5de"}`, // à changer
    token: "",
  });
  return response;
}

export async function createNewFlow(body: Omit<IFlow, "_id" | "email">) {
  console.log("body: ", body);
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows`,
    token: "",
    body,
  });
  return response;
}

export async function upsertFlowEdge(
  flowId: string,
  edge: IEdge,
  node: INodes
) {
  const { _id: edgeId, ...restEdge } = edge;
  const { _id: nodeId, ...restNode } = node;
  return fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/edges/${edgeId}`,
    token: "",
    body: { edge: restEdge, node: restNode },
  });
}

export async function updateFlowPosition(
  flowId: string,
  position: INodePosition
) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/position`,
    token: "",
    body: position,
  });
  return response;
}

export async function activateWorkflow() {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows/activate`,
    token: "",
    body: "",
  });
  return response;
}

export async function deleteFlow(id: string) {
  const response = await fetchJSON({
    method: Methods.DELETE,
    path: `/flows/${id}`,
    token: "",
  });
  return response;
}
