import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../redux/hook';
import { restoreAuth } from '../redux/slices/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';

import SplashScreen from '../screens/SplashScreen';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { AppStackParamList } from './types';
import SettingsPermissionScreen from '../screens/SettingsPermissionScreen';
import BluetoothConnectionScreen from '../screens/BluetoothConnectionScreen';
import { USER_INFO_KEY } from '../storage/storageKeys';

const Stack = createStackNavigator<AppStackParamList>();

const AppNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated: authIsAuthenticated } = useAppSelector(
    state => state.auth,
  );

  const [appState, setAppState] = useState<{
    isLoading: boolean;
    isAuthenticated: boolean;
    hasPermissions: boolean;
  }>({
    isLoading: true,
    isAuthenticated: false,
    hasPermissions: false,
  });

  const handleSplashFinish = async (
    isAuthenticated: boolean,
    hasPermissions: boolean,
  ) => {
    setAppState({ isLoading: false, isAuthenticated, hasPermissions });

    // Restore auth in Redux if authenticated
    if (isAuthenticated) {
      const userJson = await AsyncStorage.getItem(USER_INFO_KEY);
      if (userJson) {
        const user = JSON.parse(userJson);
        dispatch(restoreAuth({ user }));
      }
    }
  };

  if (appState.isLoading) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!appState.isAuthenticated || !authIsAuthenticated ? (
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
