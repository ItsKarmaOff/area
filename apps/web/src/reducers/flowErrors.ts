import {
  CLEAR_NODE_ERROR_REQUEST,
  CLEAR_NODE_ERROR_SUCCESS,
  CLEAR_NODE_ERROR_FAILURE,
  FlowErrorsAction,
} from "../actions/flowErrors";

interface FlowErrorsState {
  clearing: boolean;
  error: string | null;
}

const initialState: FlowErrorsState = {
  clearing: false,
  error: null,
};

/**
 * Reducer for flow errors state
 * Handles error clearing operations
 */
export default function flowErrors(
  state: FlowErrorsState = initialState,
  action: FlowErrorsAction
): FlowErrorsState {
  switch (action.type) {
    case CLEAR_NODE_ERROR_REQUEST:
      return {
        ...state,
        clearing: true,
        error: null,
      };

    case CLEAR_NODE_ERROR_SUCCESS:
      return {
        ...state,
        clearing: false,
        error: null,
      };

    case CLEAR_NODE_ERROR_FAILURE:
      return {
        ...state,
        clearing: false,
        error: action.payload,
      };

    default:
      return state;
  }
}
