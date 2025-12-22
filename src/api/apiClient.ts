import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { ENV } from '../config/env';
import {
  getAuthToken,
  getRefreshToken,
  storeAuthToken,
  storeRefreshToken,
  clearTokens,
} from '../storage/tokenStorage';
import { store } from '../redux/store';
import { logoutUser } from '../redux/slices/authSlice';

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  for (const prom of failedQueue) {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  }
  failedQueue = [];
};

const apiClient: AxiosInstance = axios.create({
  baseURL: ENV.BASE_URL,
  timeout: ENV.TIMEOUT,
  headers: { 'Content-Type': 'application/json' },
  // Allow credentials for now (needed to send JSESSIONID to be cleared)
  withCredentials: true,
});

console.log('ENV.BASE_URL', ENV.BASE_URL);

// Request interceptor: attach access token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getAuthToken();

    if (token) {
      // Decode JWT to see the payload
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('🔐 Request interceptor:');
        console.log('🔐   URL:', config.url);
        console.log('🔐   Token userId:', payload.userId);
        console.log('🔐   Token username:', payload.username);
        console.log(
          '🔐   Token iat:',
          new Date(payload.iat * 1000).toISOString(),
        );
      } catch (e) {
        console.log('🔐 Could not decode token');
      }
    } else {
      console.log('🔐 Request interceptor - NO TOKEN for URL:', config.url);
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // Also log first 50 chars to see if token is different
      console.log('🔐   Token (first 50):', token.substring(0, 50));
    } else {
      // CRITICAL FIX: Remove Authorization header if no token exists
      delete config.headers.Authorization;
    }

    console.log(
      '🔐   Authorization header:',
      config.headers.Authorization ? 'SET' : 'NOT SET',
    );

    return config;
  },
  error => Promise.reject(error),
);

// Interceptor to check for cookies
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Check if server is setting cookies
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      console.error('⚠️ WARNING: Backend is setting cookies!', setCookie);
    }
    return response;
  },
  async error => {
    const originalRequest = error.config;

    // Check if this is a 401 error and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        const refreshToken = await getRefreshToken();

        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Try to refresh the token with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const res = await axios.post(
          `${ENV.BASE_URL}/auth/refresh`,
          { refreshToken },
          { signal: controller.signal },
        );

        clearTimeout(timeoutId);

        const { accessToken, refreshToken: newRefreshToken } = res.data;

        // Save new tokens
        await storeAuthToken(accessToken);
        await storeRefreshToken(newRefreshToken);

        processQueue(null, accessToken);
        isRefreshing = false;

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (err: any) {
        processQueue(err, null);
        isRefreshing = false;

        console.error('Token refresh failed:', err.message);

        // Clear everything and force logout
        clearApiClientHeaders();
        await clearTokens();
        store.dispatch(logoutUser());

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);

// CRITICAL FIX: Add function to clear any cached headers
export const clearApiClientHeaders = () => {
  // Remove Authorization header from default headers
  delete apiClient.defaults.headers.common['Authorization'];
  delete apiClient.defaults.headers['Authorization'];

  // Clear all possible header locations
  if (apiClient.defaults.headers.common) {
    delete apiClient.defaults.headers.common.Authorization;
    delete apiClient.defaults.headers.common.Cookie;
  }
  if (apiClient.defaults.headers.post) {
    delete apiClient.defaults.headers.post.Authorization;
    delete apiClient.defaults.headers.post.Cookie;
  }
  if (apiClient.defaults.headers.get) {
    delete apiClient.defaults.headers.get.Authorization;
    delete apiClient.defaults.headers.get.Cookie;
  }
  if (apiClient.defaults.headers.put) {
    delete apiClient.defaults.headers.put.Authorization;
    delete apiClient.defaults.headers.put.Cookie;
  }
  if (apiClient.defaults.headers.delete) {
    delete apiClient.defaults.headers.delete.Authorization;
    delete apiClient.defaults.headers.delete.Cookie;
  }
  if (apiClient.defaults.headers.patch) {
    delete apiClient.defaults.headers.patch.Authorization;
    delete apiClient.defaults.headers.patch.Cookie;
  }

  // Clear the failed queue
  failedQueue = [];
  isRefreshing = false;

  // CRITICAL: Reset axios default adapter to clear any cached connections
  delete (apiClient.defaults as any).adapter;

  console.log(
    '✅ API Client headers and connections cleared from all locations',
  );
};

export default apiClient;
