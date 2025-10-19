import { combineReducers } from "redux";

import counter from "./counter";
import flowErrors from "./flowErrors";

const rootReducer = combineReducers({
  counter,
  flowErrors,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
