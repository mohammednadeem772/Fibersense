import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import locationReducer from './slices/locationSlice';
import surveyReducer from './slices/surveySlice';
import trackingReducer from './slices/trackingSlice';
import surveyorReducer from './slices/surveyorSlice';
import blocksReducer from './slices/blocksSlice';
import routeReducer from './slices/ringRoutesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    location: locationReducer,
    survey: surveyReducer,
    tracking: trackingReducer,
    surveyor: surveyorReducer,
    blocks: blocksReducer,
    route: routeReducer,
  },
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
