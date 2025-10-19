import { Dispatch } from "redux";
import { clearNodeError as clearNodeErrorAPI } from "../services/flowErrors";
import toast from "react-hot-toast";

// Action types
export const CLEAR_NODE_ERROR_REQUEST = "FLOW_ERRORS/CLEAR_NODE_ERROR_REQUEST";
export const CLEAR_NODE_ERROR_SUCCESS = "FLOW_ERRORS/CLEAR_NODE_ERROR_SUCCESS";
export const CLEAR_NODE_ERROR_FAILURE = "FLOW_ERRORS/CLEAR_NODE_ERROR_FAILURE";

// Action interfaces
interface ClearNodeErrorRequestAction {
  type: typeof CLEAR_NODE_ERROR_REQUEST;
}

interface ClearNodeErrorSuccessAction {
  type: typeof CLEAR_NODE_ERROR_SUCCESS;
  payload: {
    flowId: string;
    nodeId: string;
  };
}

interface ClearNodeErrorFailureAction {
  type: typeof CLEAR_NODE_ERROR_FAILURE;
  payload: string;
}

export type FlowErrorsAction =
  | ClearNodeErrorRequestAction
  | ClearNodeErrorSuccessAction
  | ClearNodeErrorFailureAction;

/**
 * Clear node error action
 * Updates Redux state and calls API
 * @param flowId - The ID of the flow
 * @param nodeId - The ID of the node to clear errors for
 */
export const clearNodeError =
  (flowId: string, nodeId: string) => async (dispatch: Dispatch) => {
    dispatch({ type: CLEAR_NODE_ERROR_REQUEST });

    try {
      await clearNodeErrorAPI(flowId, nodeId);

      dispatch({
        type: CLEAR_NODE_ERROR_SUCCESS,
        payload: { flowId, nodeId },
      });

      toast.success("Error cleared successfully");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to clear error";

      dispatch({
        type: CLEAR_NODE_ERROR_FAILURE,
        payload: errorMessage,
      });

      toast.error(errorMessage);
    }
  };
