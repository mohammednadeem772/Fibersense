// components/GPSDebugPanel.tsx
// Add this to your screen for easy GPS testing
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { useAlert } from '../../../components/AlertProvider';

interface GPSDebugPanelProps {
  onLocationReceived?: (location: any) => void;
}

const GPSDebugPanel: React.FC<GPSDebugPanelProps> = ({
  onLocationReceived,
}) => {
  const { showAlert } = useAlert();
  const [status, setStatus] = useState<string>('idle');
  const [lastLocation, setLastLocation] = useState<any>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 9)]);
    console.log('🧪 GPS Debug:', message);
  };

  useEffect(() => {
    return () => {
      if (watchId !== null) {
        Geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  const testGetCurrentPosition = () => {
    setStatus('requesting');
    addLog('🔄 Requesting current position...');

    Geolocation.getCurrentPosition(
      position => {
        setStatus('success');
        setLastLocation(position.coords);
        onLocationReceived?.(position.coords);

        addLog(
          `✅ Position received: ${position.coords.latitude.toFixed(6)}, ` +
            `${position.coords.longitude.toFixed(
              6,
            )} (±${position.coords.accuracy?.toFixed(0)}m)`,
        );

        showAlert(
          'GPS Position Received',
          `Latitude: ${position.coords.latitude.toFixed(6)}\n` +
            `Longitude: ${position.coords.longitude.toFixed(6)}\n` +
            `Accuracy: ${position.coords.accuracy?.toFixed(1)}m\n` +
            `Timestamp: ${new Date(position.timestamp).toLocaleTimeString()}`,
        );
      },
      error => {
        setStatus('error');
        addLog(`❌ Error (code ${error.code}): ${error.message}`);

        showAlert(
          'GPS Error',
          `Code: ${error.code}\nMessage: ${error.message}\n\n` +
            (error.code === 2
              ? '💡 Location services may be disabled'
              : error.code === 3
              ? '💡 Timeout - try increasing timeout or use Extended Controls'
              : '💡 Check permissions and location settings'),
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      },
    );
  };

  const testWatchPosition = () => {
    if (watchId !== null) {
      Geolocation.clearWatch(watchId);
      setWatchId(null);
      setStatus('idle');
      addLog('🛑 Watch stopped');
      return;
    }

    setStatus('watching');
    addLog('👀 Starting watch position...');

    const id = Geolocation.watchPosition(
      position => {
        setLastLocation(position.coords);
        onLocationReceived?.(position.coords);
        addLog(
          `📍 Watch update: ${position.coords.latitude.toFixed(6)}, ` +
            `${position.coords.longitude.toFixed(6)}`,
        );
      },
      error => {
        addLog(`⚠️ Watch error (${error.code}): ${error.message}`);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 2,
        interval: 1000,
        fastestInterval: 500,
      },
    );

    setWatchId(id);
    addLog(`✅ Watch started (ID: ${id})`);
  };

  const sendTestLocation = (name: string, lat: number, lng: number) => {
    addLog(`📤 Send this via ADB: adb emu geo fix ${lng} ${lat}`);
    showAlert(
      'Send Test Location',
      `Use this ADB command:\n\nadb emu geo fix ${lng} ${lat}\n\nOr use Extended Controls:\n1. Click ⋮ on emulator\n2. Select Location\n3. Enter: ${lat}, ${lng}\n4. Click SEND`,
      [{ text: 'OK' }],
    );
  };

  const clearLogs = () => {
    setLogs([]);
    addLog('🧹 Logs cleared');
  };

  return (
    <View className="bg-yellow-50 border-2 border-yellow-400 rounded-lg m-2 p-3">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-lg font-bold text-yellow-900">
          🧪 GPS Debug Panel
        </Text>
        <View
          className={`px-2 py-1 rounded-full ${
            status === 'success'
              ? 'bg-green-500'
              : status === 'error'
              ? 'bg-red-500'
              : status === 'watching'
              ? 'bg-blue-500'
              : status === 'requesting'
              ? 'bg-yellow-500'
              : 'bg-gray-400'
          }`}
        >
          <Text className="text-white text-xs font-bold">
            {status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Last Location */}
      {lastLocation && (
        <View className="bg-white p-2 rounded mb-3 border border-yellow-200">
          <Text className="text-xs font-bold text-gray-700 mb-1">
            Last Location:
          </Text>
          <Text className="text-xs text-gray-600">
            Lat: {lastLocation.latitude.toFixed(6)}
            {'\n'}
            Lng: {lastLocation.longitude.toFixed(6)}
            {'\n'}
            Accuracy: {lastLocation.accuracy?.toFixed(1)}m{'\n'}
            Speed: {lastLocation.speed?.toFixed(1) || 0} m/s
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      <View className="gap-2 mb-3">
        <TouchableOpacity
          onPress={testGetCurrentPosition}
          disabled={status === 'requesting'}
          className={`p-3 rounded-lg ${
            status === 'requesting' ? 'bg-gray-400' : 'bg-blue-500'
          }`}
        >
          <Text className="text-white text-center font-bold text-sm">
            {status === 'requesting'
              ? 'Getting Position...'
              : '📍 Get Current Position'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={testWatchPosition}
          className={`p-3 rounded-lg ${
            watchId !== null ? 'bg-red-500' : 'bg-green-500'
          }`}
        >
          <Text className="text-white text-center font-bold text-sm">
            {watchId !== null ? '🛑 Stop Watch' : '👀 Start Watch Position'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Test Locations */}
      <Text className="text-xs font-bold text-gray-700 mb-2">
        Quick Test Locations:
      </Text>
      <View className="flex-row flex-wrap gap-2 mb-3">
        <TouchableOpacity
          onPress={() => sendTestLocation('Chennai', 13.0827, 80.2707)}
          className="bg-purple-500 px-3 py-2 rounded"
        >
          <Text className="text-white text-xs font-bold">Chennai</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => sendTestLocation('Mumbai', 19.076, 72.8777)}
          className="bg-purple-500 px-3 py-2 rounded"
        >
          <Text className="text-white text-xs font-bold">Mumbai</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => sendTestLocation('Delhi', 28.6139, 77.209)}
          className="bg-purple-500 px-3 py-2 rounded"
        >
          <Text className="text-white text-xs font-bold">Delhi</Text>
        </TouchableOpacity>
      </View>

      {/* Logs */}
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-xs font-bold text-gray-700">Activity Log:</Text>
        <TouchableOpacity onPress={clearLogs}>
          <Text className="text-xs text-blue-600 font-bold">Clear</Text>
        </TouchableOpacity>
      </View>
      <ScrollView className="bg-white p-2 rounded border border-yellow-200 max-h-32">
        {logs.length === 0 ? (
          <Text className="text-xs text-gray-400 italic">No activity yet</Text>
        ) : (
          logs.map((log, index) => (
            <Text key={index} className="text-xs text-gray-700 mb-1 font-mono">
              {log}
            </Text>
          ))
        )}
      </ScrollView>

      {/* Instructions */}
      <View className="bg-blue-50 p-2 rounded mt-3 border border-blue-200">
        <Text className="text-xs font-bold text-blue-900 mb-1">
          💡 How to Set Location:
        </Text>
        <Text className="text-xs text-blue-800">
          1. Click ⋮ on emulator toolbar{'\n'}
          2. Select "Location"{'\n'}
          3. Enter coordinates or search{'\n'}
          4. Click "SEND" or "SET LOCATION"{'\n'}
          5. Or use: adb emu geo fix {'<lng> <lat>'}
        </Text>
      </View>
    </View>
  );
};

export default GPSDebugPanel;
