import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import {
  AUTH_TOKEN_KEY,
  DYNAMIC_PREFIXES,
  REFRESH_TOKEN_KEY,
  STATIC_KEYS,
  USER_INFO_KEY,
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

// Clear all tokens and user info
export const clearTokens = async (): Promise<void> => {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const dynamicKeys = allKeys.filter(key =>
      DYNAMIC_PREFIXES.some(prefix => key.startsWith(prefix)),
    );

    const keysToRemove = [...STATIC_KEYS, ...dynamicKeys];

    if (keysToRemove.length > 0) {
      await AsyncStorage.multiRemove(keysToRemove);
    }
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
};
