import { NavigatorScreenParams } from '@react-navigation/native';
import { Block, Coordinate, RingRoute } from '../interfaces';

export type MainTabParamList = {
  Dashboard: undefined;
  Map: undefined;
  Profile: undefined;
  File: undefined;
};
export type RootStackParamList = {
  // Authentication flow
  Auth: undefined;
  Main: undefined;
  SettingsPermission: undefined;
  BluetoothConnection: undefined;

  MainTabs: NavigatorScreenParams<MainTabParamList>;
  BlockOverview: { block: Block };
  RingDetail: { ring: RingRoute; block: Block | undefined | null };
  CaptureDeviation: {
    ringId?: number;
    currentLocation?: Coordinate | null;
  };
  BOQ: { ringId: number | null };
  MeterScanner: undefined;
  MeterReadingsList: undefined;
};

export type AuthStackParamList = {
  // Authentication flow
  Auth: undefined;
  Login: undefined;
  SettingsPermission: undefined;
  BluetoothConnection: undefined;
  Main: undefined;
  Splash: undefined;
};

// Add this for App level
export type AppStackParamList = {
  Auth: undefined;
  Main: undefined;
  SettingsPermission: undefined;
  BluetoothConnection: undefined;
};
