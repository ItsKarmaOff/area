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

export async function activateWorkflow() {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows/activate`,
    token: "",
    body: "",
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
