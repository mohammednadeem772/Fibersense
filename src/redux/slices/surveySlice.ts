import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Location, Surveyor } from '../../types';

interface SurveyState {
  currentLocation: Location | null;
  locationsHistory: Location[];
  isTracking: boolean;
}

const initialState: SurveyState = {
  currentLocation: null,
  locationsHistory: [],
  isTracking: false,
};

const surveySlice = createSlice({
  name: 'survey',
  initialState,
  reducers: {
    setCurrentSurvey: (state, action: PayloadAction<Surveyor>) => {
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

export const { setCurrentSurvey, setTracking, clearHistory } = surveySlice.actions;
export default surveySlice.reducer;