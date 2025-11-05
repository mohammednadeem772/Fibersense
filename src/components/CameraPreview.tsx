import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/Ionicons';

interface CameraPreviewProps {
  cameraRef: React.RefObject<Camera>;
  isActive: boolean;
  isRecording: boolean;
  isCapturing: boolean;
  isLiveTracking: boolean;
  currentLocation: { latitude: number; longitude: number };
  onRetryCamera: () => void;
  hasPermission: boolean;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  cameraRef,
  isActive,
  isRecording,
  isCapturing,
  isLiveTracking,
  currentLocation,
  onRetryCamera,
  hasPermission,
}) => {
  const devices = useCameraDevices();
  const device = devices?.back || devices.find(d => d.position === 'back');
  const [isCameraMounted, setIsCameraMounted] = useState(false);

  useEffect(() => {
    setIsCameraMounted(true);
    return () => setIsCameraMounted(false);
  }, []);

  if (!isCameraMounted || !isActive) {
    return (
      <View className="h-full bg-gray-900 items-center justify-center">
        <ActivityIndicator size="large" color="white" />
        <Text className="text-white mt-2">Initializing Camera...</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View className="h-full bg-gray-900 items-center justify-center p-6">
        <Icon name="camera-outline" size={48} color="#6B7280" />
        <Text className="text-gray-400 text-base mt-4 text-center">
          Camera permission required
        </Text>
        <Text className="text-gray-500 text-sm mt-2 text-center">
          This app needs camera and microphone access to capture photos and
          videos.
        </Text>
        <TouchableOpacity
          className="bg-blue-600 px-6 py-3 rounded-lg mt-4"
          onPress={onRetryCamera}
        >
          <Text className="text-white text-sm font-semibold">
            Grant Permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View className="h-full bg-gray-900 items-center justify-center p-6">
        <Icon name="camera-outline" size={48} color="#6B7280" />
        <Text className="text-gray-400 text-base mt-4 text-center">
          Camera not available
        </Text>
        <TouchableOpacity
          className="bg-blue-600 px-6 py-3 rounded-lg mt-4"
          onPress={onRetryCamera}
        >
          <Text className="text-white text-sm font-semibold">Retry Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="relative h-full">
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        photo={true}
        video={true}
        audio={true}
      />

      {/* Recording Indicator */}
      {isRecording && (
        <View className="absolute top-4 left-4 bg-red-600 px-3 py-1.5 rounded-md flex-row items-center">
          <View className="w-2 h-2 bg-white rounded-full mr-2" />
          <Text className="text-white text-xs font-semibold">Recording...</Text>
        </View>
      )}

      {/* Capture Indicator */}
      {isCapturing && !isRecording && (
        <View className="absolute top-4 left-4 bg-blue-600 px-3 py-1.5 rounded-md flex-row items-center">
          <ActivityIndicator size="small" color="white" />
          <Text className="text-white text-xs font-semibold ml-2">
            Capturing...
          </Text>
        </View>
      )}

      {/* Live Location Overlay on Camera */}
      <View className="absolute bottom-4 left-4 right-4 bg-black/80 rounded-lg p-3 border border-white/20">
        <View className="flex-row items-center mb-2">
          <Icon name="location" size={16} color="#10B981" />
          <Text className="text-white text-sm font-semibold ml-2">
            {isLiveTracking ? 'LIVE LOCATION' : 'CURRENT LOCATION'}
          </Text>
          {isLiveTracking && (
            <View className="w-2 h-2 bg-green-500 rounded-full ml-2" />
          )}
        </View>
        <View className="flex-row justify-between">
          <View className="flex-1">
            <Text className="text-gray-300 text-xs">Latitude</Text>
            <Text className="text-white text-sm font-mono mt-0.5">
              {currentLocation.latitude.toFixed(5)}
            </Text>
          </View>
          <View className="flex-1 items-end">
            <Text className="text-gray-300 text-xs">Longitude</Text>
            <Text className="text-white text-sm font-mono mt-0.5">
              {currentLocation.longitude.toFixed(5)}
            </Text>
          </View>
        </View>
        {isLiveTracking && (
          <Text className="text-green-400 text-xs mt-1 text-center">
            Live updates active • 1s intervals
          </Text>
        )}
      </View>
    </View>
  );
};
