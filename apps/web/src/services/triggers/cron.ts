import { fetchJSON, Methods } from "../fetch";

export async function updateNodeCronValue(updateCronValue: {
  cronId: string;
  body: { cronValue: string };
}) {
  const response = await fetchJSON({
    method: Methods.PUT,
    path: `/triggers/cron/${updateCronValue.cronId}`,
    token: "",
    body: updateCronValue.body,
  });
  return response;
}
