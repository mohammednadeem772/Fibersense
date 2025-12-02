// components/StatsHeaderComponent.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const LiveTrackingStatus: React.FC<{
  trackedPoints: any[];
  trackingStats: any;
  totalDistance: number;
  currentLocation?: any;
  onStop: () => void;
}> = ({
  trackedPoints,
  trackingStats,
  totalDistance,
  currentLocation,
  onStop,
}) => (
  <View className="mx-4 mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
    <View className="flex-row items-center justify-between mb-3">
      <View className="flex-row items-center">
        <View className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse" />
        <Text className="text-green-800 font-semibold">
          LIVE TRACKING ACTIVE
        </Text>
      </View>
      <View className="flex-row items-center">
        <Text className="text-green-600 text-sm mr-2">
          {trackingStats?.duration}s
        </Text>
        <TouchableOpacity onPress={onStop}>
          <Icon name="stop-circle" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>

    <View className="flex-row justify-between mb-2">
      <View className="items-center">
        <Text className="text-green-700 font-bold text-lg">
          {trackedPoints.length}
        </Text>
        <Text className="text-green-600 text-xs">Points</Text>
      </View>

      <View className="items-center">
        <Text className="text-green-700 font-bold text-lg">
          {(totalDistance / 1000).toFixed(2)}km
        </Text>
        <Text className="text-green-600 text-xs">Distance</Text>
      </View>

      <View className="items-center">
        <Text className="text-green-700 font-bold text-lg">
          {currentLocation?.accuracy
            ? `±${currentLocation.accuracy.toFixed(0)}m`
            : 'N/A'}
        </Text>
        <Text className="text-green-600 text-xs">Accuracy</Text>
      </View>
    </View>

    {currentLocation && (
      <View className="mt-2 p-2 bg-green-100 rounded">
        <Text className="text-green-700 text-xs text-center font-mono">
          Lat: {currentLocation.latitude.toFixed(6)}
        </Text>
        <Text className="text-green-700 text-xs text-center font-mono">
          Lng: {currentLocation.longitude.toFixed(6)}
        </Text>
      </View>
    )}
  </View>
);

export default LiveTrackingStatus;
