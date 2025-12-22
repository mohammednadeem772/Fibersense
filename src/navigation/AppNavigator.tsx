import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../redux/hook';
import { restoreAuth, resetAuth } from '../redux/slices/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';

import SplashScreen from '../screens/SplashScreen';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { AppStackParamList } from './types';
import SettingsPermissionScreen from '../screens/SettingsPermissionScreen';
import BluetoothConnectionScreen from '../screens/BluetoothConnectionScreen';
import { USER_INFO_KEY, AUTH_TOKEN_KEY, PERMISSIONS_KEY } from '../storage/storageKeys';
import { logAllStorage } from '../screens/ringDetails/utils/debugStorage';

const Stack = createStackNavigator<AppStackParamList>();

const AppNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated: authIsAuthenticated, user,isLoggedIn } = useAppSelector(
    state => state.auth,
  );

  const [appState, setAppState] = useState<{
    isLoading: boolean;
    hasPermissions: boolean;
  }>({
    isLoading: true,
    hasPermissions: false,
  });

  useEffect(() => {
    logAllStorage('AppNavigator Mounted');
    console.log("isLoggedIn",isLoggedIn)
  }, [isLoggedIn]);

  // Effect to ensure Redux state and AsyncStorage are in sync
  useEffect(() => {
    const checkAuthConsistency = async () => {
      // If Redux says we're authenticated, verify with AsyncStorage
      if (authIsAuthenticated) {
        try {
          const [token, userJson] = await Promise.all([
            AsyncStorage.getItem(AUTH_TOKEN_KEY),
            AsyncStorage.getItem(USER_INFO_KEY),
          ]);
          
          // If AsyncStorage doesn't have auth data, reset Redux state
          if (!token || !userJson) {
            console.log('Auth inconsistency detected, resetting...');
            dispatch(resetAuth());
          }
        } catch (error) {
          console.error('Error checking auth consistency:', error);
        }
      }
    };
    
    checkAuthConsistency();
  }, [authIsAuthenticated, dispatch]);

  const handleSplashFinish = async (
    isAuthenticated: boolean,
    hasPermissions: boolean,
  ) => {
    setAppState({ isLoading: false, hasPermissions });

    // Restore auth in Redux only if properly authenticated
    if (isAuthenticated) {
      try {
        const [userJson, token] = await Promise.all([
          AsyncStorage.getItem(USER_INFO_KEY),
          AsyncStorage.getItem(AUTH_TOKEN_KEY),
        ]);
        
        if (userJson && token) {
          try {
            const user = JSON.parse(userJson);
            dispatch(restoreAuth({ user }));
          } catch (parseError) {
            console.error('Error parsing user info:', parseError);
            // Clear corrupted data
            await AsyncStorage.removeItem(USER_INFO_KEY);
            setAppState(prev => ({ ...prev, hasPermissions: false }));
          }
        } else {
          // Missing auth data, clear everything
          await AsyncStorage.multiRemove([USER_INFO_KEY, AUTH_TOKEN_KEY, PERMISSIONS_KEY]);
          dispatch(resetAuth());
        }
      } catch (error) {
        console.error('Error restoring auth:', error);
        dispatch(resetAuth());
      }
    }
  };

  if (appState.isLoading) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // Determine navigation based on Redux auth state
  const shouldShowAuth = !authIsAuthenticated || !user;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {shouldShowAuth ? (
          // Show Auth flow
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : !appState.hasPermissions ? (
          // Show Permission flow for authenticated users
          <>
            <Stack.Screen
              name="SettingsPermission"
              component={SettingsPermissionScreen}
            />
            <Stack.Screen
              name="BluetoothConnection"
              component={BluetoothConnectionScreen}
            />
            {/* After permissions are granted, we'll navigate to Main */}
            <Stack.Screen name="Main" component={MainNavigator} />
          </>
        ) : (
          // Show Main app
          <Stack.Screen name="Main" component={MainNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;