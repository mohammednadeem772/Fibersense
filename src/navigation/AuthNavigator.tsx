import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/LoginScreen';
import SettingsPermissionScreen from '../screens/SettingsPermissionScreen';
import BluetoothConnectionScreen from '../screens/BluetoothConnectionScreen';
import { AuthStackParamList } from './types';
import MainNavigator from './MainNavigator';

const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Auth"
        component={LoginScreen} // Directly use LoginScreen
      />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen
        name="SettingsPermission"
        component={SettingsPermissionScreen}
      />
      <Stack.Screen
        name="BluetoothConnection"
        component={BluetoothConnectionScreen}
      />
      <Stack.Screen name="Main" component={MainNavigator} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
