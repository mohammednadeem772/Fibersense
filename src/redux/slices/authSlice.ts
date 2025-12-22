import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  clearTokens,
  saveUserInfo,
  storeAuthToken,
  storeRefreshToken,
  getAuthToken, // ADD THIS
} from '../../storage/tokenStorage';
import { User } from '../../types';
import { authService } from '../../api/services/authService';
import { LoginPayload, LoginResponse } from '../../interfaces';
import { clearApiClientHeaders } from '../../api/apiClient'; // IMPORT THIS

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload: LoginPayload, thunkAPI) => {
    try {
      console.log('🔵 Login starting for:', payload.username);
      
      // CRITICAL: Clear ALL old auth data BEFORE login
      console.log('🧹 Clearing any existing auth data before login');
      clearApiClientHeaders();
      await clearTokens();
      
      console.log('📡 Making login API call');
      const response = (await authService.login(payload)) as LoginResponse;
      console.log('🔵 Login response received');

      // Extract data from the nested response structure
      const { user, tokens } = response;
      
      console.log('💾 Storing new tokens for userId:', user.id);
      
      // Store tokens
      await storeAuthToken(tokens.accessToken);
      await storeRefreshToken(tokens.refreshToken);
      await saveUserInfo(user);
      
      // Verify tokens were stored
      const storedToken = await getAuthToken();
      console.log('✅ Token stored, first 20 chars:', storedToken?.substring(0, 20));
      console.log('✅ User stored:', user.username, user.id);

      return user; // Return the user object
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      // Handle different error structures
      const errorMessage =
        error.response?.data?.message || error.message || 'Login failed';
      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, thunkAPI) => {
  // CRITICAL: Clear local data FIRST, before API call
  // This ensures cleanup happens even if API fails
  try {
    console.log('🧹 Starting logout - clearing local data first');
    clearApiClientHeaders();
    await clearTokens();
    console.log('✅ Local data cleared');
  } catch (clearError) {
    console.error('❌ Error clearing local data:', clearError);
  }
  
  // Then try to call logout API (but don't fail if it errors)
  try {
    await authService.logout();
    console.log('✅ Logout API call successful - server session cleared');
  } catch (error) {
    console.warn('⚠️ Logout API failed (500), but local data already cleared:', error);
    // Don't reject - we've already cleared local data
  }
  
  console.log('✅ Logout complete');
});

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoggedIn: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoggedIn: false,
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
    restoreAuth: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
    resetAuth: state => {
      // CRITICAL FIX: Also clear API headers when resetting auth
      clearApiClientHeaders();
      return initialState;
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
        state.isLoggedIn = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.isLoggedIn = false;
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
        state.isLoggedIn = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, state => {
        state.loading = false;
        // Even if logout API fails, clear local state
        clearApiClientHeaders(); // ALSO CLEAR ON REJECTION
        state.user = null;
        state.isAuthenticated = false;
        state.isLoggedIn = false;
        state.error = null;
      });
  },
});

export const { clearError, restoreAuth, resetAuth } = authSlice.actions;
export default authSlice.reducer;