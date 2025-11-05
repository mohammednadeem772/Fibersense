import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Location } from '../../types';

interface LocationState {
  currentLocation: Location | null;
  locationsHistory: Location[];
  isTracking: boolean;
}

const initialState: LocationState = {
  currentLocation: null,
  locationsHistory: [],
  isTracking: false,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setCurrentLocation: (state, action: PayloadAction<Location>) => {
      state.currentLocation = action.payload;
      state.locationsHistory.unshift({
        ...action.payload,
        timestamp: new Date().toISOString(),
      });
      
      if (state.locationsHistory.length > 100) {
        state.locationsHistory = state.locationsHistory.slice(0, 100);
      }
    },
    setTracking: (state, action: PayloadAction<boolean>) => {
      state.isTracking = action.payload;
    },
    clearHistory: (state) => {
      state.locationsHistory = [];
    },
  },
});

export const { setCurrentLocation, setTracking, clearHistory } = locationSlice.actions;
export default locationSlice.reducer;