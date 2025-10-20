import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchFlowErrors,
  clearNodeError,
  FlowErrorsResponse,
} from "@/services/flowErrors";
import toast from "react-hot-toast";
import { useEffect, useRef } from "react";
import { IFlow, INodeExecutionError, INodes } from "@repo/types";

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
      const currentErrorCount = query.data.errorCount;

      // Create a hash of error data that includes retry counts
      // This ensures we detect changes even when error count stays the same but retry counts increase
      const currentErrorDataHash = JSON.stringify(
        query.data.nodes.map(n => ({
          nodeId: n.nodeId,
          retryCount: n.error.retryCount,
          timestamp: n.error.timestamp
        }))
      );

      console.log("🔍 [useFlowErrors] Effect triggered", {
        flowId,
        currentErrorCount,
        previousDataHash: previousErrorDataHashRef.current?.substring(0, 50),
        currentDataHash: currentErrorDataHash.substring(0, 50),
        errorNodes: query.data.nodes.map(n => ({
          nodeId: n.nodeId,
          type: n.type,
          label: n.label,
          retryCount: n.error.retryCount
        }))
      });

      // If error data changed (not just count, but also retry counts), perform optimistic update
      const shouldUpdate = previousErrorDataHashRef.current !== null &&
                           previousErrorDataHashRef.current !== currentErrorDataHash;

      console.log("🔎 [useFlowErrors] Checking if should update", {
        previousIsNull: previousErrorDataHashRef.current === null,
        dataHashesAreEqual: previousErrorDataHashRef.current === currentErrorDataHash,
        shouldUpdate,
        previousHash: previousErrorDataHashRef.current?.substring(0, 50),
        currentHash: currentErrorDataHash.substring(0, 50)
      });

      if (shouldUpdate) {
        console.log("✨ [useFlowErrors] Error data changed! Performing optimistic update", {
          errorCount: currentErrorCount,
          nodesWithErrors: query.data.nodes.length
        });

        // OPTIMISTIC UPDATE: Immediately update flow cache with error data
        // This eliminates the delay between ErrorPanel and NodeErrorWrapper updates
        const updatedFlow = queryClient.setQueryData(["flows", flowId], (oldFlow: IFlow | undefined) => {
          console.log("📝 [useFlowErrors] setQueryData called", {
            hasOldFlow: !!oldFlow,
            oldFlowNodeCount: oldFlow?.nodes.length,
            oldFlowNodes: oldFlow?.nodes.map(n => ({
              _id: n._id?.toString(),
              nodeId: n.nodeId?.toString(),
              type: n.type,
              hasError: !!n.lastExecutionError,
              errorRetryCount: n.lastExecutionError?.retryCount
            }))
          });

          if (!oldFlow) {
            console.warn("⚠️ [useFlowErrors] No oldFlow found in cache!");
            return oldFlow;
          }

          // Create a map of errors by nodeId for O(1) lookup
          const errorsByNodeId = new Map<string, INodeExecutionError>(
            query.data.nodes.map((errorNode) => {
              // Convert API timestamp string back to Date object
              const errorWithDate: INodeExecutionError = {
                ...errorNode.error,
                timestamp: new Date(errorNode.error.timestamp),
              };
              console.log("🗺️ [useFlowErrors] Mapping error", {
                nodeId: errorNode.nodeId,
                retryCount: errorWithDate.retryCount,
                errorType: errorWithDate.errorType
              });
              return [errorNode.nodeId, errorWithDate];
            })
          );

          console.log("🗺️ [useFlowErrors] Error map created", {
            errorMapSize: errorsByNodeId.size,
            errorMapKeys: Array.from(errorsByNodeId.keys())
          });

          // Update nodes with new error data
          const updatedNodes = oldFlow.nodes.map((node) => {
            // Handle both nodeId and _id for compatibility
            const nodeIdStr = node.nodeId?.toString() || node._id?.toString();
            const errorForNode = errorsByNodeId.get(nodeIdStr);

            console.log("🔄 [useFlowErrors] Processing node", {
              nodeIdStr,
              type: node.type,
              hasErrorForNode: !!errorForNode,
              errorRetryCount: errorForNode?.retryCount,
              hadPreviousError: !!node.lastExecutionError,
              previousRetryCount: node.lastExecutionError?.retryCount
            });

            if (errorForNode) {
              // Node has an error - update it
              console.log("✅ [useFlowErrors] Updating node with error", {
                nodeIdStr,
                newRetryCount: errorForNode.retryCount
              });
              return { ...node, lastExecutionError: errorForNode };
            } else if (node.lastExecutionError) {
              // Node had an error but it's cleared now - remove it
              console.log("🧹 [useFlowErrors] Clearing error from node", { nodeIdStr });
              return { ...node, lastExecutionError: null };
            }

            // No change for this node
            return node;
          });

          const result = { ...oldFlow, nodes: updatedNodes };
          console.log("💾 [useFlowErrors] Returning updated flow", {
            updatedNodeCount: updatedNodes.length,
            nodesWithErrors: updatedNodes.filter(n => n.lastExecutionError).length,
            updatedNodes: updatedNodes.map(n => ({
              _id: n._id?.toString(),
              nodeId: n.nodeId?.toString(),
              type: n.type,
              hasError: !!n.lastExecutionError,
              errorRetryCount: n.lastExecutionError?.retryCount
            }))
          });

          return result;
        });

        console.log("💫 [useFlowErrors] setQueryData completed", {
          returnedFlow: updatedFlow ? {
            nodesCount: (updatedFlow as IFlow).nodes.length,
            nodesWithErrors: (updatedFlow as IFlow).nodes.filter((n: INodes) => n.lastExecutionError).length
          } : null
        });

        // Invalidate flow query to trigger a server fetch in the background
        // This will confirm our optimistic update with the server's actual state
        // The invalidation happens after the optimistic update is applied,
        // so the UI updates instantly while server confirmation happens in background
        console.log("🔄 [useFlowErrors] Invalidating flow query for server confirmation");
        queryClient.invalidateQueries({
          queryKey: ["flows", flowId]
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
