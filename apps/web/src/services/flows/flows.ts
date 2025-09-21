import { IEdge, IFlow } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export async function getFlows(): Promise<IFlow[]> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: "/flows",
    token: "",
  });
  return response;
}

export async function createNewFlow(body: Omit<IFlow, "_id" | "email">) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows`,
    token: "",
    body,
  });
  return response;
}

export async function upsertFlowEdge(flowId: string, edge: IEdge) {
  const { id, ...rest } = edge;
  return fetchJSON({
    method: Methods.PUT,
    path: `/flows/${flowId}/edges/${id}`,
    token: "",
    body: rest,
  });
}

export async function deleteFlow(id: string) {
  const response = await fetchJSON({
    method: Methods.DELETE,
    path: `/flows/${id}`,
    token: "",
  });
  return response;
}
