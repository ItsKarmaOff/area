import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchFlowErrors,
  clearNodeError,
  FlowErrorsResponse,
} from "@/services/flowErrors";
import toast from "react-hot-toast";
import { useEffect, useRef } from "react";
import { IFlow, INodeExecutionError } from "@repo/types";

/**
 * Hook to fetch all errors for a specific flow
 * Auto-refetches every 10 seconds for real-time updates
 * Automatically invalidates flow data when error state changes to sync node visuals
 * @param flowId - The ID of the flow to fetch errors for
 * @returns Query result with flow errors data
 */
export function useFlowErrors(flowId: string) {
  const queryClient = useQueryClient();
  const previousErrorDataHashRef = useRef<string | null>(null);

  const query = useQuery<FlowErrorsResponse>({
    queryKey: ["flowErrors", flowId],
    queryFn: () => fetchFlowErrors(flowId),
    enabled: !!flowId,
    refetchInterval: 10000, // Poll every 10 seconds for real-time updates
    retry: 1,
    staleTime: 5000, // Consider data stale after 5 seconds
  });

  // Optimistically update flow cache when error data changes, then invalidate for server confirmation
  useEffect(() => {
    if (query.data) {
      // Create a hash of error data that includes retry counts
      // This ensures we detect changes even when error count stays the same but retry counts increase
      const currentErrorDataHash = JSON.stringify(
        query.data.nodes.map((n) => ({
          nodeId: n.nodeId,
          retryCount: n.error.retryCount,
          timestamp: n.error.timestamp,
        }))
      );

      // If error data changed (not just count, but also retry counts), perform optimistic update
      const shouldUpdate =
        previousErrorDataHashRef.current !== null &&
        previousErrorDataHashRef.current !== currentErrorDataHash;

      if (shouldUpdate) {
        // OPTIMISTIC UPDATE: Immediately update flow cache with error data
        // This eliminates the delay between ErrorPanel and NodeErrorWrapper updates
        queryClient.setQueryData(
          ["flows", flowId],
          (oldFlow: IFlow | undefined) => {
            if (!oldFlow) return oldFlow;

            // Create a map of errors by nodeId for O(1) lookup
            const errorsByNodeId = new Map<string, INodeExecutionError>(
              query.data.nodes.map((errorNode) => {
                // Convert API timestamp string back to Date object
                const errorWithDate: INodeExecutionError = {
                  ...errorNode.error,
                  timestamp: new Date(errorNode.error.timestamp),
                };
                return [errorNode.nodeId, errorWithDate];
              })
            );

            // Update nodes with new error data
            const updatedNodes = oldFlow.nodes.map((node) => {
              // Handle both nodeId and _id for compatibility
              const nodeIdStr = node.nodeId?.toString() || node._id?.toString();
              const errorForNode = errorsByNodeId.get(nodeIdStr);

              if (errorForNode) {
                // Node has an error - update it
                return { ...node, lastExecutionError: errorForNode };
              } else if (node.lastExecutionError) {
                // Node had an error but it's cleared now - remove it
                return { ...node, lastExecutionError: null };
              }

              // No change for this node
              return node;
            });

            return { ...oldFlow, nodes: updatedNodes };
          }
        );

        // Invalidate flow query to trigger a server fetch in the background
        // This will confirm our optimistic update with the server's actual state
        // The invalidation happens after the optimistic update is applied,
        // so the UI updates instantly while server confirmation happens in background
        queryClient.invalidateQueries({
          queryKey: ["flows", flowId],
        });
      }

      previousErrorDataHashRef.current = currentErrorDataHash;
    }
  }, [query.data, flowId, queryClient]);

  return query;
}

/**
 * Hook to clear a specific node's error
 * Invalidates flow and error queries on success
 * @returns Mutation function and state
 */
export function useClearNodeError() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ flowId, nodeId }: { flowId: string; nodeId: string }) =>
      clearNodeError(flowId, nodeId),
    onSuccess: (_, { flowId }) => {
      // Invalidate both flow and error queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
      queryClient.invalidateQueries({ queryKey: ["flowErrors", flowId] });
      queryClient.invalidateQueries({ queryKey: ["flows"] });
      toast.success("Error cleared successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to clear error");
    },
  });
}
