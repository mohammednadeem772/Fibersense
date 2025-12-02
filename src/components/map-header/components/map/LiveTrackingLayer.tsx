import React from 'react';
import { Polyline, Marker, Circle } from 'react-native-maps';
import { LiveTrackingConfig } from '../../types/map.types';

interface LiveTrackingLayerProps {
  liveTracking?: LiveTrackingConfig;
}

/**
 * LiveTrackingLayer - Renders live tracking path and current location
 * Displays the route traced during live tracking with start/end markers
 */
export const LiveTrackingLayer: React.FC<LiveTrackingLayerProps> = ({
  liveTracking,
}) => {
  if (!liveTracking?.trackedPoints || liveTracking.trackedPoints.length === 0) {
    return null;
  }

  const trackedPoints = liveTracking.trackedPoints;
  const currentLocation = trackedPoints[trackedPoints.length - 1];

  return (
    <>
      {/* Tracked Path Line */}
      {trackedPoints.length > 1 && (
        <Polyline
          coordinates={trackedPoints}
          strokeColor="#1f2937"
          strokeWidth={4}
          lineCap="round"
          lineJoin="round"
          lineDashPattern={[5, 5]}
        />
      )}

      {/* Current Location Circle */}
      {currentLocation && (
        <>
          <Circle
            center={currentLocation}
            radius={liveTracking.accuracy || 10}
            fillColor="rgba(59, 130, 246, 0.1)"
            strokeColor="rgba(59, 130, 246, 0.5)"
            strokeWidth={2}
          />

          <Marker
            coordinate={currentLocation}
            title="Current Location"
            pinColor="#3b82f6"
            flat
          />
        </>
      )}

      {/* Start Point */}
      {trackedPoints[0] && (
        <Marker
          coordinate={trackedPoints[0]}
          title="Tracking Start"
          pinColor="#10b981"
          flat
        />
      )}
    </>
  );
};
