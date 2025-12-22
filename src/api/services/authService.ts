import { LoginPayload } from '../../interfaces';
import apiClient from '../apiClient';
import endpoints from '../endpoints';

export const authService = {
  login: async (data: LoginPayload) => {
    console.log("data", data);
    const response = await apiClient.post(endpoints.auth.login, data);
    console.log("Response", response);
    
    // CHECK: Is backend setting cookies?
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      console.warn('⚠️ Backend set cookies on login:', setCookie);
      console.warn('⚠️ These cookies will persist across logins!');
    }
    
    return response.data;
  },

  logout: async () => {
    // Add timeout to prevent hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      // CRITICAL: Use axios instance to ensure cookies are sent
      // The backend MUST clear the JSESSIONID cookie in its response
      const response = await apiClient.post(endpoints.auth.logout, {}, {
        signal: controller.signal,
        // Ensure cookies are sent so server can clear them
        withCredentials: true,
      });
      clearTimeout(timeoutId);
      
      // CHECK: Did backend clear cookies?
      const setCookie = response.headers['set-cookie'];
      if (setCookie) {
        console.log('✅ Backend sent Set-Cookie on logout:', setCookie);
        // Should see something like: JSESSIONID=; Max-Age=0
      } else {
        console.warn('⚠️ Backend did not send Set-Cookie header on logout');
        console.warn('⚠️ JSESSIONID cookie will persist across logins!');
      }
      
      return response.data;
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError' || error.code === 'ECONNABORTED') {
        console.warn('Logout API timed out after 5 seconds');
      }
      
      console.error('❌ Logout failed:', error.message);
      console.warn('⚠️ Server-side session may not be cleared');
      
      // Re-throw so the thunk knows it failed
      throw error;
    }
  },
};