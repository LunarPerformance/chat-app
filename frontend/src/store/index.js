import { createStore, compose, combineReducers, applyMiddleware } from 'redux';

import thunkMiddleware from 'redux-thunk';
import { messengerReducer } from './reducer/messengerReducer';
import { authReducer } from './reducer/authReducer';
const rootReducer = combineReducers({ auth: authReducer, messenger: messengerReducer });

const middleware = [thunkMiddleware];

const store = createStore(
  rootReducer,
  compose(applyMiddleware(...middleware), import.meta.env.VITE_REDUX)
);

export default store;
