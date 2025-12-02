import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LiveTrackingConfig } from '../../types/map.types';

interface LiveTrackingStatusProps {
  liveTracking?: LiveTrackingConfig;
}

export const LiveTrackingStatus: React.FC<LiveTrackingStatusProps> = ({
  liveTracking,
}) => {
  if (!liveTracking) {
    return null;
  }

  const pointCount = liveTracking.trackedPoints?.length || 0;
  const distance = liveTracking.totalDistance || 0;

  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.status}>🔴 RECORDING</Text>
        <Text style={styles.info}>
          {pointCount} points • {(distance / 1000).toFixed(2)} km
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 80,
    left: 16,
    zIndex: 10,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  info: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
});
