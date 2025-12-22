import { configureStore, combineReducers } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import locationReducer from './slices/locationSlice';
import surveyReducer from './slices/surveySlice';
import trackingReducer from './slices/trackingSlice';
import surveyorReducer from './slices/surveyorSlice';
import blocksReducer from './slices/blocksSlice';
import routeReducer from './slices/ringRoutesSlice';
import permissionReducer from './slices/permissionSlice';

// Combine all reducers
const appReducer = combineReducers({
  auth: authReducer,
  permissions: permissionReducer,
  location: locationReducer,
  survey: surveyReducer,
  tracking: trackingReducer,
  surveyor: surveyorReducer,
  blocks: blocksReducer,
  route: routeReducer,
});

// Root reducer that can reset the entire state
const rootReducer = (state: any, action: any) => {
  console.log("action-type",action.type);
  // When logout action is dispatched, reset ALL slices to initial state
  if (action.type === 'auth/logoutUser/fulfilled' || action.type === 'auth/resetAuth') {
    console.log('🧹 Clearing entire Redux store on logout');
    state = undefined; // This resets ALL slices to their initial state
  }
  
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['tracking/addTrackedPoint'],
        // Ignore these field paths in all actions
        ignoredActionPaths: ['payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['tracking.trackedPoints'],
      },
    }),
  devTools: true,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;