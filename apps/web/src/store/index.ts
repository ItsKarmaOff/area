import { createStore, applyMiddleware, compose } from 'redux';
import thunk from 'redux-thunk';
import promiseMiddleware from 'redux-promise-middleware';
import logger from 'redux-logger';
import rootReducer from '../reducers';

const isDev = process.env.NODE_ENV !== 'production';
const middlewares: any[] = [thunk, promiseMiddleware];
if (isDev) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  middlewares.push(logger);
}

const composeEnhancers = (typeof window !== 'undefined' && (window as any).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose;

const store = createStore(rootReducer as any, composeEnhancers(applyMiddleware(...middlewares)));

export type RootState = ReturnType<typeof rootReducer>;
export default store;
