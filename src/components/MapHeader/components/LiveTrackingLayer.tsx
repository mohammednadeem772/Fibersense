// components/LiveTrackingLayer.tsx
import React from 'react';
import { Polyline, Marker } from 'react-native-maps';
import { View, Text } from 'react-native';
import { LiveTrackingConfig } from '../types/map.types';

interface LiveTrackingLayerProps {
  liveTracking?: LiveTrackingConfig;
}

export const LiveTrackingLayer: React.FC<LiveTrackingLayerProps> = ({
  liveTracking,
}) => {
  if (!liveTracking) return null;

  return (
    <>
      {/* Tracked Path Polyline */}
      {liveTracking.trackedPoints && liveTracking.trackedPoints.length > 1 && (
        <Polyline
          coordinates={liveTracking.trackedPoints}
          strokeColor="#22C55E"
          strokeWidth={4}
          lineCap="round"
          lineJoin="round"
        />
      )}

      {/* Current Location Marker */}
      {liveTracking.currentLocation && (
        <Marker
          coordinate={liveTracking.currentLocation}
          anchor={{ x: 0.5, y: 0.5 }}
          tracksViewChanges={false}
        >
          <View className="items-center justify-center">
            <View className="w-8 h-8 bg-green-500 rounded-full border-2 border-white shadow-lg items-center justify-center">
              <View className="w-2 h-2 bg-white rounded-full" />
            </View>
            {liveTracking.currentLocation.accuracy && (
              <View className="mt-1 bg-black/70 px-2 py-1 rounded">
                <Text className="text-white text-xs">
                  ±{liveTracking.currentLocation.accuracy.toFixed(0)}m
                </Text>
              </View>
            )}
          </View>
        </Marker>
      )}

      {/* Tracked Points Markers */}
      {liveTracking.trackedPoints?.map((point, index) => (
        <Marker
          key={`tracked-${index}`}
          coordinate={point}
          anchor={{ x: 0.5, y: 0.5 }}
          tracksViewChanges={false}
        >
          <View className="w-3 h-3 bg-green-400 rounded-full border border-white" />
        </Marker>
      ))}
    </>
  );
};