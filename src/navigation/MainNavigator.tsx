import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';

// Screens
import BlockOverviewScreen from '../screens/BlockOverviewScreen';
import CaptureDeviationScreen from '../screens/CaptureDeviationScreen';
import BOQScreen from '../screens/BOQScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MeterScannerScreen from '../screens/MeterScanner';
import MeterReadingsListScreen from '../screens/MeterReadingsListScreen';
import { MainTabParamList, RootStackParamList } from './types';
import { useNavigationState } from '@react-navigation/native';
import { BackHandler } from 'react-native';
import { DashboardScreen } from '../screens/Dashboard';
import { RingDetailScreen } from '../screens/ringDetails';
import { useAlert } from '../components/AlertProvider';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

const MainTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarShowLabel: false,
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
      headerShown: false,
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Map" component={BlockOverviewScreen} />
    <Tab.Screen name="File" component={DashboardScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const MainNavigator: React.FC = () => {
  const state = useNavigationState(state => state);
  const { showAlert } = useAlert();
  useEffect(() => {
    const backAction = () => {
      const currentRoute = state?.routes[state.index]?.name ?? '';

      // Allow exit only from Dashboard
      if (currentRoute === 'MainTabs') {
        const nestedState = state.routes[state.index].state;
        const tabIndex = nestedState?.index ?? 0;
        const tabRoute = nestedState?.routes?.[tabIndex]?.name;

        if (tabRoute === 'Dashboard') {
          showAlert('Exit App', 'Are you sure you want to exit?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Exit', onPress: () => BackHandler.exitApp() },
          ]);
          return true;
        }
      }

      // Default back
      return false;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => subscription.remove();
  }, [state]);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="BlockOverview" component={BlockOverviewScreen} />
      <Stack.Screen name="RingDetail" component={RingDetailScreen} />
      <Stack.Screen
        name="CaptureDeviation"
        component={CaptureDeviationScreen}
      />
      <Stack.Screen name="BOQ" component={BOQScreen} />
      <Stack.Screen
        name="MeterReadingsList"
        component={MeterReadingsListScreen}
      />
      <Stack.Screen name="MeterScanner" component={MeterScannerScreen} />
    </Stack.Navigator>
  );
};

export default MainNavigator;
