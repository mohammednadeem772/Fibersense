// components/MapOverlays.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LiveTrackingConfig, CapturedMedia } from '../types/map.types';

interface StatusBarProps {
  statusMessage: string;
  liveTracking?: LiveTrackingConfig;
}

export const MapStatusBar: React.FC<StatusBarProps> = ({
  statusMessage,
  liveTracking,
}) => (
  <View className="absolute top-4 right-4 left-4 flex-row justify-between items-center pointer-events-none">
    <View className="bg-black/70 px-2 py-1 rounded">
      <Text className="text-white text-xs">{statusMessage}</Text>
    </View>
    {liveTracking?.isTracking && liveTracking.currentLocation && (
      <View className="bg-green-600 px-2 py-1 rounded">
        <Text className="text-white text-xs">
          {liveTracking.currentLocation.accuracy
            ? `±${liveTracking.currentLocation.accuracy.toFixed(0)}m`
            : 'GPS'}
        </Text>
      </View>
    )}
  </View>
);

interface LiveTrackingStatusProps {
  liveTracking?: LiveTrackingConfig;
}

export const LiveTrackingStatus: React.FC<LiveTrackingStatusProps> = ({
  liveTracking,
}) => {
  if (!liveTracking?.isTracking) return null;

  return (
    <View className="absolute top-4 left-4 bg-red-500 px-3 py-2 rounded-lg shadow-lg">
      <View className="flex-row items-center">
        <View className="w-2 h-2 bg-white rounded-full mr-2" />
        <Text className="text-white text-sm font-bold">LIVE TRACKING</Text>
      </View>
      {liveTracking.trackedPoints && (
        <Text className="text-white text-xs mt-1">
          {liveTracking.trackedPoints.length} points captured
        </Text>
      )}
      {liveTracking.currentLocation?.accuracy && (
        <Text className="text-white text-xs">
          Accuracy: ±{liveTracking.currentLocation.accuracy.toFixed(0)}m
        </Text>
      )}
    </View>
  );
};

interface MediaStatusProps {
  capturedMedia: CapturedMedia[];
}

export const MediaStatus: React.FC<MediaStatusProps> = ({ capturedMedia }) => {
  if (capturedMedia.length === 0) return null;

  return (
    <View className="absolute top-20 left-4 bg-blue-500 px-3 py-2 rounded-lg shadow-lg">
      <Text className="text-white text-sm font-bold">
        {capturedMedia.length} Media Captured
      </Text>
      <Text className="text-white text-xs mt-1">
        {capturedMedia.filter(m => m.type === 'photo').length} photos,{' '}
        {capturedMedia.filter(m => m.type === 'video').length} videos
      </Text>
    </View>
  );
};

interface DoubleTapHintProps {
  show?: boolean;
}

export const DoubleTapHint: React.FC<DoubleTapHintProps> = ({ show }) => {
  if (!show) return null;

  return (
    <View className="absolute bottom-16 left-4 bg-black/70 px-3 py-2 rounded-lg">
      <Text className="text-white text-xs">
        Double tap map to add manual point
      </Text>
    </View>
  );
};

interface ShowAllRoutesButtonProps {
  visible: boolean;
  onPress: () => void;
}

export const ShowAllRoutesButton: React.FC<ShowAllRoutesButtonProps> = ({
  visible,
  onPress,
}) => {
  if (!visible) return null;

  return (
    <TouchableOpacity
      className="absolute top-4 left-4 bg-white px-3 py-2 rounded-lg shadow-lg border border-gray-200 flex-row items-center z-10"
      onPress={onPress}
    >
      <Text className="text-sm font-medium text-gray-700">
        Show All Routes
      </Text>
    </TouchableOpacity>
  );
};