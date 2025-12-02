// redux/slices/surveyorSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { surveyorService } from '../../api';
import { SurveyorAssignment, SurveyorProfile } from '../../interfaces/Surveyor';

// Async thunks
export const fetchSurveyorProfile = createAsyncThunk<
  SurveyorProfile,
  void,
  { rejectValue: string }
>('surveyor/fetchProfile', async (_, thunkAPI) => {
  try {
    return await surveyorService.getProfile();
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message ||
        error.message ||
        'Failed to fetch profile',
    );
  }
});

export const fetchSurveyorAssignments = createAsyncThunk<
  SurveyorAssignment,
  void,
  { rejectValue: string }
>('surveyor/fetchAssignments', async (_, thunkAPI) => {
  try {
    const response = await surveyorService.getAssignments();
    console.log("Response",response)
    return response;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message ||
        error.message ||
        'Failed to fetch assignments',
    );
  }
});

interface SurveyorState {
  profile: SurveyorProfile | null;
  assignments: SurveyorAssignment | null;
  loading: boolean;
  error: string | null;
}

const initialState: SurveyorState = {
  profile: null,
  assignments: null,
  loading: false,
  error: null,
};

const surveyorSlice = createSlice({
  name: 'surveyor',
  initialState,
  reducers: {
    clearSurveyorState: state => {
      state.profile = null;
      state.assignments = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      // Profile
      .addCase(fetchSurveyorProfile.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSurveyorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchSurveyorProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch profile';
      })
      // Assignments
      .addCase(fetchSurveyorAssignments.pending, state => {
        state.loading = true;
        state.error = null;
        console.log("Pending")
      })
      .addCase(fetchSurveyorAssignments.fulfilled, (state, action) => {
        state.loading = false;
        console.log("action.payload",action.payload)
        state.assignments = action.payload;
      })
      .addCase(fetchSurveyorAssignments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch assignments';
        console.log("error",action.payload)
      });
  },
});

// Export actions and reducer
export const { clearSurveyorState } = surveyorSlice.actions;
export default surveyorSlice.reducer;
