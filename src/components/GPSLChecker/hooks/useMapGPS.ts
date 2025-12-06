import { useCallback } from 'react';
import { useGPS, UseGPSOptions, GPSLocation } from './useGPS';

export interface UseMapGPSReturn extends ReturnType<typeof useGPS> {
  goToCurrentLocation: (mapRef: React.RefObject<any>) => Promise<boolean>;
  animateToLocation: (
    mapRef: React.RefObject<any>,
    location: GPSLocation,
    zoomLevel?: number,
  ) => void;
  fitToCoordinates: (
    mapRef: React.RefObject<any>,
    coordinates: GPSLocation[],
    padding?: number,
  ) => void;
}

export const useMapGPS = (options?: UseGPSOptions): UseMapGPSReturn => {
  // Get all core GPS functionality
  const coreGPS = useGPS({
    highAccuracy: true,
    watchPosition: true,
    ...options,
  });

  // Map-specific: Go to current location
  const goToCurrentLocation = useCallback(
    async (mapRef: React.RefObject<any>): Promise<boolean> => {
      if (!coreGPS.hasPermission) {
        const granted = await coreGPS.requestPermission();
        if (!granted) {
          return false;
        }
      }

      if (!coreGPS.isLocationEnabled) {
        return false;
      }

      const location = await coreGPS.getCurrentLocation();
      if (location && mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          500,
        );
        return true;
      }

      return false;
    },
    [coreGPS],
  );

  // Map-specific: Animate to specific location
  const animateToLocation = useCallback(
    (
      mapRef: React.RefObject<any>,
      location: GPSLocation,
      zoomLevel: number = 0.01,
    ) => {
      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: zoomLevel,
            longitudeDelta: zoomLevel,
          },
          500,
        );
      }
    },
    [],
  );

  // Map-specific: Fit to multiple coordinates
  const fitToCoordinates = useCallback(
    (
      mapRef: React.RefObject<any>,
      coordinates: GPSLocation[],
      padding: number = 50,
    ) => {
      if (mapRef.current && coordinates.length > 0) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: {
            top: padding,
            right: padding,
            bottom: padding,
            left: padding,
          },
          animated: true,
        });
      }
    },
    [],
  );

  // Return everything: core GPS + map-specific functions
  return {
    ...coreGPS,
    goToCurrentLocation,
    animateToLocation,
    fitToCoordinates,
  };
};
