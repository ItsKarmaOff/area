import * as Redux from "redux";
import { createStore, applyMiddleware, compose } from "redux";
import thunk from "redux-thunk";
import promiseMiddleware from "redux-promise-middleware";
import logger from "redux-logger";
import rootReducer from "../reducers";

const isDev = process.env.NODE_ENV !== "production";
const middlewares: Redux.Middleware[] = [thunk, promiseMiddleware];
if (isDev) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  middlewares.push(logger as Redux.Middleware);
}

const composeEnhancers =
  (typeof window !== "undefined" &&
    (
      window as Window & {
        __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof compose;
      }
    ).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) ||
  compose;

const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(...middlewares))
);

export default store;
