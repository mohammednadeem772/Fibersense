import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ringRoutesService } from '../../api';

export const fetchRingRouteById = createAsyncThunk(
  'ringRoutes/fetchById',
  async (id: number, thunkAPI) => {
    try {
      return await ringRoutesService.getById(id);
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

export const fetchRingSurveyData = createAsyncThunk(
  'ringRoutes/fetchSurveyData',
  async (id: number, thunkAPI) => {
    try {
      return await ringRoutesService.getSurveyData(id);
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

export const fetchRingRoutesByIds = createAsyncThunk(
  'ringRoutes/fetchByIds',
  async (ids: number[] | string, thunkAPI) => {
    try {
      return await ringRoutesService.getByIds(ids);
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

interface RingRoutesState {
  currentRoute: any;
  routeData: any[];
  fetchedRoutes: any[];
  loading: boolean;
  error: string | null;
}

const initialState: RingRoutesState = {
  currentRoute: null,
  routeData: [],
  fetchedRoutes: [],
  loading: false,
  error: null,
};

const ringRoutesSlice = createSlice({
  name: 'ringRoutes',
  initialState,
  reducers: {
    clearSurveyorState: state => {
      state.currentRoute = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchRingRouteById.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRingRouteById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRoute = action.payload;
      })
      .addCase(fetchRingRouteById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchRingSurveyData.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRingSurveyData.fulfilled, (state, action) => {
        state.loading = false;
        state.routeData = action.payload;
      })
      .addCase(fetchRingSurveyData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchRingRoutesByIds.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRingRoutesByIds.fulfilled, (state, action) => {
        state.error = null;
        console.log("action-fetchRingRoutesByIds",action.payload);
        state.loading = false;
        state.fetchedRoutes = action.payload;
      })
      .addCase(fetchRingRoutesByIds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSurveyorState } = ringRoutesSlice.actions;
export default ringRoutesSlice.reducer;
