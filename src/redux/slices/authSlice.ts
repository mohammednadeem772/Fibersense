import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  clearTokens,
  saveUserInfo,
  storeAuthToken,
  storeRefreshToken,
} from '../../storage/tokenStorage';
import { User } from '../../types';
import { authService } from '../../api/services/authService';
import { LoginPayload, LoginResponse } from '../../interfaces';

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload: LoginPayload, thunkAPI) => {
    try {
      console.log('Login payload:', payload);
      const response = (await authService.login(payload)) as LoginResponse;
      console.log('response', JSON.stringify(response));

      // Extract data from the nested response structure
      const { user, tokens } = response;
      // Store tokens
      await storeAuthToken(tokens.accessToken);
      await storeRefreshToken(tokens.refreshToken);
      await saveUserInfo(user);

      return user; // Return the user object
    } catch (error: any) {
      // Handle different error structures
      const errorMessage =
        error.response?.data?.message || error.message || 'Login failed';
      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await authService.logout();
  } catch (error) {
    console.warn(
      'Logout API call failed, but clearing local tokens anyway',
      error,
    );
  } finally {
    // Always clear tokens regardless of API call success
    await clearTokens();
  }
});

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    // Optional: Add reducer to restore auth state from storage
    restoreAuth: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
  },
  extraReducers: builder => {
    builder
      // Login cases
      .addCase(loginUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
      })
      // Logout cases
      .addCase(logoutUser.pending, state => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, state => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, state => {
        state.loading = false;
        // Even if logout API fails, clear local state
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearError, setUser, restoreAuth } = authSlice.actions;
export default authSlice.reducer;
