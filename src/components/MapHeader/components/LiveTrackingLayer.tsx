// components/LiveTrackingLayer.tsx - Renders the green tracking polyline
import React, { memo } from 'react';
import { Polyline, Marker, Circle } from 'react-native-maps';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { LiveTrackingConfig } from '../types/map.types';

interface LiveTrackingLayerProps {
  liveTracking?: LiveTrackingConfig;
}

export const LiveTrackingLayer: React.FC<LiveTrackingLayerProps> = memo(
  ({ liveTracking }) => {
    if (!liveTracking?.isTracking) {
      return null;
    }

    console.log('🎨 Rendering LiveTrackingLayer:', {
      tracking: liveTracking.isTracking,
      pointsCount: liveTracking.trackedPoints?.length || 0,
      hasCurrentLocation: !!liveTracking.currentLocation,
    });

    const trackedPoints = liveTracking.trackedPoints || [];
    const currentLocation = liveTracking.currentLocation;
    console.log('📍 Tracked Points:', trackedPoints);

    return (
      <>
        {/* ✅ CRITICAL: Render the green polyline for tracked path */}
        {trackedPoints.length >= 2 && (
          <>
            <Polyline
              coordinates={trackedPoints}
              strokeColor="#10B981" // Green color for live tracking
              strokeWidth={4}
              lineCap="round"
              lineJoin="round"
              geodesic={true}
            />

            {/* Optional: Add a subtle shadow/outline for better visibility */}
            <Polyline
              coordinates={trackedPoints}
              strokeColor="rgba(16, 185, 129, 0.3)"
              strokeWidth={8}
              lineCap="round"
              lineJoin="round"
              geodesic={true}
            />
          </>
        )}

        {/* Show markers for first and last tracked points */}
        {trackedPoints.length > 0 && (
          <>
            {/* Start marker */}
            <Marker
              coordinate={trackedPoints[0]}
              anchor={{ x: 0.5, y: 0.5 }}
              title="Start"
              description="Tracking started here"
            >
              <View className="items-center justify-center">
                <View className="w-8 h-8 bg-green-500 rounded-full border-2 border-white shadow-lg items-center justify-center">
                  <Icon name="play" size={14} color="#FFFFFF" />
                </View>
              </View>
            </Marker>

            {/* End marker (current position if tracking) */}
            {trackedPoints.length > 1 && (
              <Marker
                coordinate={trackedPoints[trackedPoints.length - 1]}
                anchor={{ x: 0.5, y: 0.5 }}
                title="Current Position"
                description={`${trackedPoints.length} points tracked`}
              >
                <View className="items-center justify-center">
                  <View className="w-10 h-10 bg-green-600 rounded-full border-3 border-white shadow-xl items-center justify-center">
                    <Icon name="location" size={18} color="#FFFFFF" />
                  </View>
                </View>
              </Marker>
            )}
          </>
        )}

        {/* Show accuracy circle for current location */}
        {currentLocation && currentLocation.accuracy && (
          <Circle
            center={currentLocation}
            radius={currentLocation.accuracy}
            strokeColor="rgba(16, 185, 129, 0.3)"
            fillColor="rgba(16, 185, 129, 0.1)"
            strokeWidth={1}
          />
        )}

        {/* Show intermediate point markers every N points for debugging */}
        {trackedPoints.length > 10 &&
          trackedPoints
            .filter(
              (_, index) =>
                index % 10 === 0 &&
                index > 0 &&
                index < trackedPoints.length - 1,
            )
            .map((point, idx) => (
              <Marker
                key={`checkpoint-${idx}`}
                coordinate={point}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View className="w-3 h-3 bg-green-400 rounded-full border border-white" />
              </Marker>
            ))}
      </>
    );
  },
);

LiveTrackingLayer.displayName = 'LiveTrackingLayer';
