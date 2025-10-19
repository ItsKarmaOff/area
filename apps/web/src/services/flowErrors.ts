import { fetchJSON, Methods } from "./fetch";
import { INodeExecutionError } from "@repo/types";

export interface NodeWithError {
  nodeId: string;
  type: string;
  label: string;
  error: Omit<INodeExecutionError, "timestamp"> & { timestamp: string }; // API returns ISO string, not Date
}

export interface FlowErrorsResponse {
  flowId: string;
  errorCount: number;
  nodes: NodeWithError[];
}

/**
 * Fetch all node errors for a given flow
 * @param flowId - The ID of the flow
 * @returns Promise containing flow errors data
 */
export async function fetchFlowErrors(
  flowId: string
): Promise<FlowErrorsResponse> {
  const response = await fetchJSON({
    method: Methods.GET,
    path: `/flows/${flowId}/errors`,
    token: "",
  });
  return response.data;
}

/**
 * Clear the error state for a specific node
 * @param flowId - The ID of the flow
 * @param nodeId - The ID of the node to clear errors for
 * @returns Promise that resolves when error is cleared
 */
export async function clearNodeError(
  flowId: string,
  nodeId: string
): Promise<void> {
  await fetchJSON({
    method: Methods.DELETE,
    path: `/flows/${flowId}/nodes/${nodeId}/errors`,
    token: "",
  });
}
