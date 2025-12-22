// SettingsPermissionScreen.tsx - Permission Only, Clean & Reusable
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  request,
  openSettings,
  PERMISSIONS,
  RESULTS,
  Permission,
} from 'react-native-permissions';
import PermissionSwitch from '../components/PermissionSwitch';
import CustomButton from '../components/CustomButton';
import { NavigationProps } from '../types';
import { FIRST_TIME_KEY, PERMISSIONS_KEY } from '../storage/storageKeys';
import { useAlert } from '../components/AlertProvider';

interface Permissions {
  location: boolean;
  camera: boolean;
  storage: boolean;
  bluetooth: boolean;
  usb: boolean;
}

const permissionItems: Array<{
  key: keyof Permissions;
  label: string;
  icon: string;
}> = [
  { key: 'location', label: 'Location', icon: '📍' },
  { key: 'camera', label: 'Camera', icon: '📷' },
  { key: 'storage', label: 'Storage', icon: '💾' },
  { key: 'bluetooth', label: 'Bluetooth', icon: '🔵' },
  { key: 'usb', label: 'USB', icon: '🔌' },
];

const SettingsPermissionScreen: React.FC<NavigationProps> = ({
  navigation,
}) => {
  const { showAlert } = useAlert();
  const [permissions, setPermissions] = useState<Permissions>({
    location: false,
    camera: false,
    storage: false,
    bluetooth: false,
    usb: false,
  });
  const [firstTime, setFirstTime] = useState(true);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    loadPermissions();

    return () => {
      mountedRef.current = false;
    };
  }, []);

  /** Load saved permissions */
  const loadPermissions = async () => {
    try {
      const saved = await AsyncStorage.getItem(PERMISSIONS_KEY);
      const firstTimeFlag = await AsyncStorage.getItem(FIRST_TIME_KEY);

      if (saved && mountedRef.current) {
        const parsed = JSON.parse(saved);
        setPermissions({
          location: parsed.location ?? false,
          camera: parsed.camera ?? false,
          storage: parsed.storage ?? false,
          bluetooth: parsed.bluetooth ?? false,
          usb: parsed.usb ?? false,
        });
      }

      if (firstTimeFlag === 'false') setFirstTime(false);
    } catch (err) {
      console.error('Failed to load permissions:', err);
    }
  };

  /** Request a single device permission */
  const requestDevicePermission = async (
    key: keyof Permissions,
  ): Promise<boolean> => {
    try {
      let permissionToRequest: Permission | null = null;

      switch (key) {
        case 'location':
          permissionToRequest =
            Platform.OS === 'android'
              ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
              : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
          break;
        case 'camera':
          permissionToRequest =
            Platform.OS === 'android'
              ? PERMISSIONS.ANDROID.CAMERA
              : PERMISSIONS.IOS.CAMERA;
          break;
        case 'storage':
          if (Platform.OS === 'android') {
            permissionToRequest =
              Platform.Version >= 33
                ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
                : PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
          } else {
            permissionToRequest = PERMISSIONS.IOS.PHOTO_LIBRARY;
          }
          break;
        case 'bluetooth':
          if (Platform.OS === 'android') {
            const connect = await request(
              PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
            );
            const scan = await request(PERMISSIONS.ANDROID.BLUETOOTH_SCAN);
            return connect === RESULTS.GRANTED && scan === RESULTS.GRANTED;
          } else {
            const iosResult = await request(PERMISSIONS.IOS.BLUETOOTH);
            return iosResult === RESULTS.GRANTED;
          }
        case 'usb':
          return true;
      }

      if (!permissionToRequest) return false;

      const result = await request(permissionToRequest);
      return result === RESULTS.GRANTED;
    } catch (err) {
      console.error(`Error requesting ${key} permission:`, err);
      return false;
    }
  };

  /** Toggle permission on/off */
  const togglePermission = async (key: keyof Permissions) => {
    try {
      const isCurrentlyGranted = permissions[key];

      if (!isCurrentlyGranted) {
        const granted = await requestDevicePermission(key);

        if (granted) {
          const updated = { ...permissions, [key]: true };
          setPermissions(updated);
          await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(updated));

          showAlert(
            `${key.charAt(0).toUpperCase() + key.slice(1)} Enabled`,
            `${
              key.charAt(0).toUpperCase() + key.slice(1)
            } permission has been enabled.`,
            [{ text: 'OK' }],
          );
        } else {
          showAlert(
            'Permission Denied',
            `${
              key.charAt(0).toUpperCase() + key.slice(1)
            } permission is required.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Settings', onPress: () => openSettings() },
            ],
          );
        }
      } else {
        const updated = { ...permissions, [key]: false };
        setPermissions(updated);
        await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(updated));

        showAlert(
          `${key.charAt(0).toUpperCase() + key.slice(1)} Disabled`,
          `To fully revoke ${
            key.charAt(0).toUpperCase() + key.slice(1)
          } access, please disable it in device settings.`,
          [{ text: 'OK' }],
        );
      }
    } catch (err) {
      console.error('togglePermission error:', err);
    }
  };

  /** Continue button handler */
  const handleContinue = async () => {
    try {
      if (firstTime) await AsyncStorage.setItem(FIRST_TIME_KEY, 'false');
      await AsyncStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));
      navigation.navigate('BluetoothConnection');
    } catch (err) {
      console.error('handleContinue error:', err);
      navigation.navigate('BluetoothConnection');
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-6">
      <Text className="text-3xl font-bold text-gray-800 mb-4">
        Settings & Permissions
      </Text>
      <Text className="text-gray-600 text-base leading-6 mb-8">
        The app requires certain permissions like Location, Camera, and Storage
        to function properly. You can control these settings here.
      </Text>

      <View className="space-y-4 mb-8">
        {permissionItems.map(({ key, label, icon }) => (
          <PermissionSwitch
            key={key}
            label={label}
            icon={icon}
            value={permissions[key]}
            onToggle={() => togglePermission(key)}
          />
        ))}
      </View>

      <CustomButton
        title="Continue"
        onPress={handleContinue}
        buttonClassName="bg-black py-4 rounded-lg mb-4"
        textClassName="text-white text-center text-lg font-semibold"
      />
    </ScrollView>
  );
};

export default SettingsPermissionScreen;
