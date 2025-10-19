import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchFlowErrors, clearNodeError, FlowErrorsResponse } from "@/services/flowErrors";
import toast from "react-hot-toast";

/**
 * Hook to fetch all errors for a specific flow
 * Auto-refetches every 10 seconds for real-time updates
 * @param flowId - The ID of the flow to fetch errors for
 * @returns Query result with flow errors data
 */
export function useFlowErrors(flowId: string) {
  return useQuery<FlowErrorsResponse>({
    queryKey: ["flowErrors", flowId],
    queryFn: () => fetchFlowErrors(flowId),
    enabled: !!flowId,
    refetchInterval: 10000, // Poll every 10 seconds for real-time updates
    retry: 1,
    staleTime: 5000, // Consider data stale after 5 seconds
  });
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
