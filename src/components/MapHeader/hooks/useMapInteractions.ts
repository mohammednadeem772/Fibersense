// hooks/useMapInteractions.ts
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { LatLng } from 'react-native-maps';
import { LiveTrackingConfig } from '../types/map.types';

export const useMapInteractions = (
  liveTracking?: LiveTrackingConfig,
  onMapPress?: (event: any) => void,
  onManualPointAdd?: (coordinate: LatLng) => void,
) => {
  const [lastTap, setLastTap] = useState<number | null>(null);

  const handleMapPress = useCallback(
    (event: any) => {
      onMapPress?.(event);

      // Double tap detection for manual point addition during tracking
      const now = Date.now();
      if (lastTap && now - lastTap < 300) {
        const { coordinate } = event.nativeEvent;

        if (liveTracking?.isTracking) {
          Alert.alert(
            'Add Manual Point',
            `Add manual tracking point at this location?\n\nLat: ${coordinate.latitude.toFixed(
              6,
            )}\nLng: ${coordinate.longitude.toFixed(6)}`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Add Point',
                onPress: () => {
                  liveTracking.onAddManualPoint?.(coordinate);
                  onManualPointAdd?.(coordinate);
                },
              },
            ],
          );
        }
      }
      setLastTap(now);
    },
    [onMapPress, liveTracking, lastTap, onManualPointAdd],
  );

  return { handleMapPress };
};