import { IFlow } from "@repo/types";
import { fetchJSON, Methods } from "../fetch";

export async function getFlows(token: string) {
  const response = await fetchJSON({
    method: Methods.GET,
    path: "/flows",
    token,
  });
  return response;
}

// export async function getFlowsByUserId(id: string) {
//   const response = await fetchJSON({
//     method: Methods.GET,
//     path: `/flows/${id}/user`,
//     token: "",
//   });
//   return response;
// }

export async function createNewFlow(body: Omit<IFlow, "_id" | "email">) {
  const response = await fetchJSON({
    method: Methods.POST,
    path: `/flows`,
    token: "",
    body,
  });
  return response;
}
