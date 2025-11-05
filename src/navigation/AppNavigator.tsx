import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';

// Screens
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import BlockOverviewScreen from '../screens/BlockOverviewScreen';
import RingDetailScreen from '../screens/RingDetailScreen';
import CaptureDeviationScreen from '../screens/CaptureDeviationScreen';
import BOQScreen from '../screens/BOQScreen';
import BluetoothConnectionScreen from '../screens/BluetoothConnectionScreen';
import SettingsPermissionScreen from '../screens/SettingsPermissionScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { RootStackParamList, MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

const MainTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarShowLabel: false, // 👈 hides the tab name
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: string;

        if (route.name === 'Dashboard') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Map') {
          iconName = focused ? 'map' : 'map-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        } else if (route.name === 'File') {
          iconName = focused ? 'document' : 'document-outline';
        } else {
          iconName = 'help';
        }

        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#000',
      tabBarInactiveTintColor: 'gray',
      headerShown: false, // optional – hides the header
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Map" component={BlockOverviewScreen} />
    <Tab.Screen name="File" component={DashboardScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SettingsPermission"
          component={SettingsPermissionScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="BluetoothConnection"
          component={BluetoothConnectionScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="BlockOverview" component={BlockOverviewScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="RingDetail" component={RingDetailScreen} options={{ headerShown: false }}/>
        <Stack.Screen
          name="CaptureDeviation"
          component={CaptureDeviationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="BOQ" component={BOQScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
