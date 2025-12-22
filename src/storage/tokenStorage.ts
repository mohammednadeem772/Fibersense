import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import {
  AUTH_TOKEN_KEY,
  DYNAMIC_PREFIXES,
  REFRESH_TOKEN_KEY,
  USER_INFO_KEY,
  PERMISSIONS_KEY,
  LAST_CONNECTED_DEVICE_KEY,
  FIRST_TIME_KEY,
  LOCATION_KEY,
  STORAGE_KEY,
} from './storageKeys';

// Store auth token
export const storeAuthToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch (error) {
    console.error('Error storing auth token:', error);
  }
};

// Get auth token
export const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Store refresh token
export const storeRefreshToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, token);
  } catch (error) {
    console.error('Error storing refresh token:', error);
  }
};

// Get refresh token
export const getRefreshToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

// Store user info
export const saveUserInfo = async (user: User): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Error storing user info:', error);
  }
};

// Get user info
export const getUserInfo = async (): Promise<User | null> => {
  try {
    const userJson = await AsyncStorage.getItem(USER_INFO_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting user info:', error);
    return null;
  }
};

// Clear all tokens and user info - UPDATED to clear ALL auth-related data
export const clearTokens = async (): Promise<void> => {
  try {
    // Get all keys
    const allKeys = await AsyncStorage.getAllKeys();

    // Create a list of all auth-related keys to remove
    const keysToRemove = [
      AUTH_TOKEN_KEY,
      REFRESH_TOKEN_KEY,
      USER_INFO_KEY,
      PERMISSIONS_KEY,
      LAST_CONNECTED_DEVICE_KEY,
      FIRST_TIME_KEY,
      LOCATION_KEY,
      STORAGE_KEY,
    ];

    // Add dynamic keys that start with specified prefixes
    const dynamicKeys = allKeys.filter(key =>
      DYNAMIC_PREFIXES.some(prefix => key.startsWith(prefix)),
    );

    // Combine static and dynamic keys
    const allKeysToRemove = [...keysToRemove, ...dynamicKeys];

    // Remove all auth-related data
    if (allKeysToRemove.length > 0) {
      await AsyncStorage.multiRemove(allKeysToRemove);
      console.log('Cleared tokens and auth data:', allKeysToRemove);
    }
  } catch (error) {
    console.error('Error clearing tokens:', error);
    throw error;
  }
};

export const clearJSessionCookie = async (baseUrl: string) => {
  try {
    // Make a request to the logout endpoint with credentials
    // This should clear the JSESSIONID on the server
    await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include', // Include cookies
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('✅ Cookie clearing request sent to server');
  } catch (error) {
    console.error('❌ Failed to clear cookie on server:', error);
  }
};
