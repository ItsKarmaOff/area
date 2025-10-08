import { IEdge, IFlow, INodePosition, INodes } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export async function getFlows(): Promise<IFlow[]> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows`,
    token: "",
  });
  return response;
}

export async function getFlow(flowId: string): Promise<IFlow> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows/${flowId}`,
    token: "",
  });
  return response;
}

export async function createFlow(name: string) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows`,
    token: "",
    body: { name },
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

export async function createNewNode(
  flowId: string,
  body: Omit<INodes, "_id" | "nodeId">
) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows/${flowId}`,
    token: "",
    body,
  });
  return response;
}

export async function upsertFlowEdge(flowId: string, edge: IEdge) {
  return fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/edges/${edge._id}`,
    token: "",
    body: { edge: edge },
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

export async function activateWorkflow(flowId: string) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows/${flowId}/activate`,
    token: "",
    body: { flow: flowId },
  });
  return response;
}

export async function deleteNode(body: { flowId: string; nodeId: string }) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/flows/${body.flowId}/node/${body.nodeId}`,
    token: "",
  });
  return response;
}

export async function deleteEdge(body: { flowId: string; edgeId: string }) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/flows/${body.flowId}/edge/${body.edgeId}/delete`,
    token: "",
  });
  return response;
}

export async function toggleFlowActive(flowId: string) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/toggle`,
    token: "",
  });
  return response;
}
