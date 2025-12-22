import React, { useEffect } from 'react';
import { View, Image, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AUTH_TOKEN_KEY,
  PERMISSIONS_KEY,
  USER_INFO_KEY,
  REFRESH_TOKEN_KEY,
} from '../storage/storageKeys';
import { useAppSelector } from '../redux/hook';

interface SplashScreenProps {
  onFinish: (isAuthenticated: boolean, hasPermissions: boolean) => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const { isLoggedIn } = useAppSelector(state => state.auth);

  useEffect(() => {
    console.log("isLoggedIn",isLoggedIn)
    checkAuthAndPermissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const checkAuthAndPermissions = async () => {
    try {
      // Show splash for minimum 2 seconds
      const startTime = Date.now();

      // Check authentication - ALL auth data must be present
      const [token, refreshToken, userJson, permissionsJson] =
        await Promise.all([
          AsyncStorage.getItem(AUTH_TOKEN_KEY),
          AsyncStorage.getItem(REFRESH_TOKEN_KEY),
          AsyncStorage.getItem(USER_INFO_KEY),
          AsyncStorage.getItem(PERMISSIONS_KEY),
        ]);

      // User is authenticated only if ALL auth data exists
      const isAuthenticated = !!(token && refreshToken && userJson);

      let hasPermissions = false;

      if (permissionsJson) {
        try {
          const permissions = JSON.parse(permissionsJson);
          // Check if essential permissions are granted
          hasPermissions = !!(
            permissions.location &&
            permissions.camera &&
            permissions.storage
          );
        } catch (parseError) {
          console.error('Error parsing permissions:', parseError);
          // Clear corrupted permissions
          await AsyncStorage.removeItem(PERMISSIONS_KEY);
        }
      }

      // Ensure minimum 2 seconds splash display
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 2000 - elapsedTime);

      setTimeout(() => {
        onFinish(isAuthenticated, hasPermissions);
      }, remainingTime);
    } catch (error) {
      console.error('Error checking auth and permissions:', error);
      // On error, show as not authenticated
      setTimeout(() => {
        onFinish(false, false);
      }, 2000);
    }
  };

  return (
    <View className="flex-1 bg-white items-center justify-center">
      <Image
        source={require('../assets/icons/app-logo.png')}
        style={{ width: 270, height: 55, resizeMode: 'contain' }}
      />
      <ActivityIndicator size="large" color="#000" style={{ marginTop: 40 }} />
    </View>
  );
};

export default SplashScreen;
