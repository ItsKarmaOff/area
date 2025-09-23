import { IEdge, IFlow, INodePosition, INodes } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export async function getFlow(flowId: string): Promise<IFlow> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows/${flowId}`,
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

export async function upsertFlowEdge(
  flowId: string,
  edge: IEdge,
  node: Omit<INodes, "nodeId">
) {
  return fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/edges/${edge._id}`,
    token: "",
    body: { edge: edge, node: node },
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
  console.log("there");
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows/${flowId}/activate`,
    token: "",
    body: { flow: flowId },
  });
  return response;
}

export async function deleteNode(body: { flowId: string; nodeId: string }) {
  console.log("deleteNode: ", body);
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/flows/${body.flowId}/node/${body.nodeId}`,
    token: "",
  });
  return response;
}
