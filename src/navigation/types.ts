import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Login: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  SettingsPermission: undefined;
  BluetoothConnection: undefined;
  BlockOverview: { block: any };
  RingDetail: { ring: any };
  CaptureDeviation: undefined;
  BOQ: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Map: undefined;
  Profile: undefined;
  File: undefined;
};