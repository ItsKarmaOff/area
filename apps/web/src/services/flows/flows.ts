import { IEdge, IFlow, INodePosition, INodes } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export async function getFlow(): Promise<IFlow> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows/${"68d141f753f91f72340403da"}`, // à changer
    token: "",
  });
  return response;
}

export async function createNewNode(body: Omit<INodes, "_id">) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows/${"68d141f753f91f72340403da"}`,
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
  body: { position: INodePosition; nodeId: string }
) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/position`,
    token: "",
    body,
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
