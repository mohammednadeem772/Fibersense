// src/redux/rootReducer.ts
import { combineReducers } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';

const appReducer = combineReducers({
  auth: authReducer,
  // other reducers
});

const rootReducer = (state: any, action: any) => {
  if (action.type === 'RESET_APP_STATE') {
    state = undefined;
  }
  return appReducer(state, action);
};

export default rootReducer;
