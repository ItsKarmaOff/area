import { ICronConfig, INodeCron } from "@/types";
import { fetchJSON, Methods } from "../fetch";

export async function getNodeCron(cronId: string): Promise<INodeCron> {
  const response = await fetchJSON<INodeCron>({
    method: Methods.GET,
    path: `/triggers/cron/${cronId}`,
    token: "",
  });
  return response;
}

export async function updateNodeCronValue(updateCronValue: {
  cronId: string;
  body: ICronConfig;
}) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/triggers/cron/${updateCronValue.cronId}`,
    token: "",
    body: updateCronValue.body,
  });
  return response;
}
