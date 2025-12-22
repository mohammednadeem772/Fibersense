import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { NavigationProps } from '../types';
import CustomButton from '../components/CustomButton';
import { BleManager, Device } from 'react-native-ble-plx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator } from 'react-native-paper';
import { LAST_CONNECTED_DEVICE_KEY } from '../storage/storageKeys';
import { useAlert } from '../components/AlertProvider';

const bleManager = new BleManager();

// Define the type for a scanned/connected device
interface DeviceData {
  id: string;
  name: string | null;
  rssi: number | null;
}

const BluetoothConnectionScreen: React.FC<NavigationProps> = ({
  navigation,
}) => {
  const { showAlert } = useAlert();
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [scannedDevices, setScannedDevices] = useState<DeviceData[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<DeviceData | null>(
    null,
  );
  const [lastConnectedDevice, setLastConnectedDevice] =
    useState<DeviceData | null>(null);

  // --- Load Last Connected Device on Mount ---
  useEffect(() => {
    const loadLastConnected = async () => {
      const saved = await AsyncStorage.getItem(LAST_CONNECTED_DEVICE_KEY);
      if (saved) {
        setLastConnectedDevice(JSON.parse(saved));
      }
    };
    loadLastConnected();

    // Cleanup: Stop Bluetooth scanning on component unmount
    return () => {
      bleManager.stopDeviceScan();
      // Optional: Disconnect any active connections here if preferred
    };
  }, []);

  // --- Bluetooth Scanning Logic ---
  const startScan = useCallback(async () => {
    if (isConnected) return;

    const state = await bleManager.state();
    console.log('state', state);
    if (state !== 'PoweredOn') {
      showAlert(
        'Bluetooth Off',
        'Please turn on Bluetooth in your device settings to scan for devices.',
      );
      return;
    }

    setScannedDevices([]);
    setIsScanning(true);

    // Start scanning for devices
    bleManager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (error, device) => {
        console.log('device', device);
        if (error) {
          setIsScanning(false);
          showAlert(
            'Bluetooth Error',
            error.message ||
              'Failed to start scan. Check Bluetooth status and permissions.',
          );
          bleManager.stopDeviceScan();
          return;
        }

        // Filter devices to only include those with a name and prevent duplicates
        if (device) {
          // *** FIX: Determine the display name ***
          let deviceName = device.name || device.localName;

          // If name is still null, use the ID (MAC address) as the fallback name
          if (!deviceName) {
            deviceName = `Device ID: ${device.id}`;
          }

          setScannedDevices(prev => {
            if (prev.findIndex(d => d.id === device.id) === -1) {
              return [
                ...prev,
                {
                  id: device.id, // Convert string to number
                  name: device.name as string,
                  rssi: device.rssi,
                },
              ];
            }
            return prev;
          });
        }
      },
    );
    // Stop scanning after 10 seconds (to save battery)
    setTimeout(() => {
      if (isScanning) {
        bleManager.stopDeviceScan();
        setIsScanning(false);
      }
    }, 10000);
  }, [isConnected, isScanning]);

  // --- Bluetooth Connection Logic ---
  const connectToDevice = async (deviceToConnect: DeviceData) => {
    bleManager.stopDeviceScan();
    setIsScanning(false);

    try {
      showAlert(
        'Connecting',
        `Attempting to connect to ${deviceToConnect.name}...`,
      );

      // Connect to the device ID
      let fullDevice: Device = await bleManager.connectToDevice(
        deviceToConnect?.id,
      );

      // Discover services and characteristics for communication
      await fullDevice.discoverAllServicesAndCharacteristics();

      // Update state and storage
      setConnectedDevice(deviceToConnect);
      setIsConnected(true);
      await AsyncStorage.setItem(
        LAST_CONNECTED_DEVICE_KEY,
        JSON.stringify(deviceToConnect),
      );
      setLastConnectedDevice(deviceToConnect);

      showAlert('Success', `Connected to ${deviceToConnect.name}!`);
    } catch (error: any) {
      console.error('Connection failed:', error);
      showAlert(
        'Connection Failed',
        `Could not connect to ${deviceToConnect.name}. Error: ${error.message}`,
      );
      setIsConnected(false);
      setConnectedDevice(null);
    }
  };

  // --- Disconnect Logic ---
  const handleDisconnect = async () => {
    if (connectedDevice) {
      try {
        await bleManager.cancelDeviceConnection(connectedDevice.id);
        setConnectedDevice(null);
        setIsConnected(false);
        showAlert(
          'Disconnected',
          `Device ${connectedDevice.name} disconnected.`,
        );
      } catch (error) {
        console.error('Disconnection failed:', error);
        // Fallback: Assume local disconnection even if cancellation failed
        setConnectedDevice(null);
        setIsConnected(false);
      }
    }
  };

  // --- USB Connection Logic (Placeholder) ---
  const handleConnectUSB = (): void => {
    // USB requires native modules and is primarily Android-only.
    showAlert(
      'USB Connection',
      'USB serial connection requires a dedicated native module setup (e.g., react-native-usb-serialport-for-android) to list and open ports.',
    );
  };

  const handleSkip = () => {
    navigation.replace('Main');
  };

  const EmptyListComponent = () => {
    if (!isScanning && scannedDevices.length === 0) {
      return (
        <Text className="text-center text-gray-500 mt-4">
          No devices found. Ensure Bluetooth is on and device is discoverable.
        </Text>
      );
    }
    return null;
  };

  return (
    <ScrollView className="flex-1 bg-white p-6">
      <View className="items-center mb-8">
        {/* ICON AND STATUS DISPLAY (Updated) */}
        <View
          className={`rounded-full p-6 mb-4 ${
            isConnected ? 'bg-green-100' : 'bg-blue-100'
          }`}
        >
          <Icon
            name={isConnected ? 'link' : 'bluetooth'}
            size={60}
            color={isConnected ? '#10B981' : '#000'}
          />
        </View>

        {/* TITLE: Dynamic text */}
        <Text className="text-2xl font-bold text-gray-800 text-center mb-2">
          {isConnected && connectedDevice?.name
            ? `Connected: ${connectedDevice.name}`
            : 'Connect Your GNSS Device'}
        </Text>

        {/* MESSAGE: Dynamic status message */}
        <Text className="text-gray-600 text-center text-base leading-6">
          {isConnected
            ? 'Data is being captured from the device. You may continue.'
            : 'Connect your GNSS device using Bluetooth or USB to capture high-accuracy coordinates during field operations.'}
        </Text>

        {/* Disconnect Button (Only visible if connected) */}
        {isConnected && (
          <CustomButton
            title="Disconnect Device"
            onPress={handleDisconnect}
            buttonClassName="bg-red-500 py-3 mt-4 rounded-lg"
            textClassName="text-white text-center text-lg font-semibold"
          />
        )}
      </View>

      {/* Connection Options (Toggles Scanning) */}
      <View className="space-y-4 mb-8">
        <TouchableOpacity
          className="flex-row items-center bg-gray-50 rounded-lg p-4 border border-gray-200 mb-2"
          onPress={isScanning ? () => bleManager.stopDeviceScan() : startScan}
          disabled={isConnected}
        >
          <Icon
            name="bluetooth"
            size={24}
            color={isScanning ? '#EF4444' : '#000'}
          />
          <Text className="ml-3 text-lg font-medium text-gray-800">
            {isScanning ? 'Stop Scanning' : 'Scan for Bluetooth Devices'}
          </Text>
          {isScanning && (
            <ActivityIndicator size="small" color="#000" className="ml-auto" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center bg-gray-50 rounded-lg p-4 border border-gray-200"
          onPress={handleConnectUSB}
          disabled={isConnected}
        >
          <Icon name="hardware-chip" size={24} color="#000" />
          <Text className="ml-3 text-lg font-medium text-gray-800">
            USB Connection
          </Text>
        </TouchableOpacity>
      </View>

      {/* Last Connected Device (Visible when not currently connected) */}
      {lastConnectedDevice && !isConnected && (
        <View className="mb-6 p-4 border-l-4 border-blue-500 bg-blue-50 rounded-lg">
          <Text className="text-base font-semibold text-blue-800 mb-2">
            Last Connected Device
          </Text>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-700">
              {lastConnectedDevice.name} ({lastConnectedDevice.id})
            </Text>
            <TouchableOpacity
              onPress={() => connectToDevice(lastConnectedDevice)}
            >
              <Text className="text-blue-500 font-bold">RECONNECT</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Scanned Devices List */}
      <Text className="text-lg font-bold text-gray-800 mb-4">
        {scannedDevices.length > 0
          ? 'Available Devices'
          : isScanning
          ? 'Scanning...'
          : 'Tap "Scan" to find devices.'}
      </Text>

      <FlatList
        data={scannedDevices.filter(d => d.id !== connectedDevice?.id)}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            className="flex-row justify-between items-center p-4 mb-2 bg-white border border-gray-200 rounded-lg shadow-sm"
            onPress={() => connectToDevice(item)}
            disabled={isConnected}
          >
            <View>
              <Text className="text-lg font-semibold text-gray-900">
                {item.name}
              </Text>
              <Text className="text-sm text-gray-500">
                Signal (RSSI): {item.rssi || 'N/A'}
              </Text>
            </View>
            <Text className="text-blue-500 font-bold">
              {isConnected ? 'CONNECTED' : 'CONNECT'}
            </Text>
          </TouchableOpacity>
        )}
        scrollEnabled={false} // Since it's inside a ScrollView
        ListEmptyComponent={EmptyListComponent}
      />

      {/* Next Button */}
      <CustomButton
        title="Continue to Main App"
        onPress={handleSkip}
        buttonClassName="bg-black py-4 rounded-lg mt-8"
        textClassName="text-white text-center text-lg font-semibold"
      />
    </ScrollView>
  );
};

export default BluetoothConnectionScreen;
