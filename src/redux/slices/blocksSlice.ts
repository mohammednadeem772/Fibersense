import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { blocksService } from '../../api';
import { Block } from '../../interfaces';

export const fetchBlockById = createAsyncThunk(
  'blocks/fetchById',
  async (id: number, thunkAPI) => {
    try {
      const data = await blocksService.getById(id);
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

interface BlocksState {
  blocks: Block | null;
  loading: boolean;
  error: string | null;
}

const initialState: BlocksState = {
  blocks: null,
  loading: false,
  error: null,
};

const blocksSlice = createSlice({
  name: 'blocks',
  initialState,
  reducers: {
    clearSurveyorState: state => {
      state.blocks = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchBlockById.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBlockById.fulfilled, (state, action) => {
        state.loading = false;
        state.blocks = action.payload;
      })
      .addCase(fetchBlockById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});
export const { clearSurveyorState } = blocksSlice.actions;
export default blocksSlice.reducer;
