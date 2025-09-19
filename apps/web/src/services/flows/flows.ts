import { fetchJSON, Methods } from "../fetch";

export async function getFLows() {
  const response = await fetchJSON({
    method: Methods.GET,
    path: "/flows",
    token: "",
  });
  return response;
}

export async function getFlowsByUserId(id: string) {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows/${id}/user`,
    token: "",
  });
  return response;
}
