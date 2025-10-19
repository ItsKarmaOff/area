import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchFlowErrors,
  clearNodeError,
  FlowErrorsResponse,
} from "@/services/flowErrors";
import toast from "react-hot-toast";
import { useEffect, useRef } from "react";

/**
 * Hook to fetch all errors for a specific flow
 * Auto-refetches every 10 seconds for real-time updates
 * Automatically invalidates flow data when error state changes to sync node visuals
 * @param flowId - The ID of the flow to fetch errors for
 * @returns Query result with flow errors data
 */
export function useFlowErrors(flowId: string) {
  const queryClient = useQueryClient();
  const previousErrorCountRef = useRef<number | null>(null);

  const query = useQuery<FlowErrorsResponse>({
    queryKey: ["flowErrors", flowId],
    queryFn: () => fetchFlowErrors(flowId),
    enabled: !!flowId,
    refetchInterval: 10000, // Poll every 10 seconds for real-time updates
    retry: 1,
    staleTime: 5000, // Consider data stale after 5 seconds
  });

  // Invalidate flow query when error count changes to update node visuals
  useEffect(() => {
    if (query.data) {
      const currentErrorCount = query.data.errorCount;

      // If error count changed, invalidate flow data to refresh nodes
      if (
        previousErrorCountRef.current !== null &&
        previousErrorCountRef.current !== currentErrorCount
      ) {
        queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
      }

      previousErrorCountRef.current = currentErrorCount;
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
