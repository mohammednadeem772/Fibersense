// hooks/useMapEffects.ts
import { useEffect } from 'react';
import MapView from 'react-native-maps';
import { MapRoute, LiveTrackingConfig } from '../types/map.types';
import { ANIMATION_DURATIONS } from '../constants/map.constants';

/**
 * Auto-fit routes when they change
 */
export const useMapAutoFit = (
  isMapReady: boolean,
  routes: MapRoute[],
  autoFitRoutes: boolean,
  fitOnRoutesChange: boolean,
  fitToRoutes: () => void,
) => {
  useEffect(() => {
    if (
      isMapReady &&
      routes.length > 0 &&
      (autoFitRoutes || fitOnRoutesChange)
    ) {
      // Increased delay to ensure routes are fully rendered
      const timer = setTimeout(() => {
        // Additional check for visible coordinates
        const hasVisibleCoords = routes.some(
          route =>
            route.isVisible !== false &&
            route.coords &&
            route.coords.length > 0,
        );

        if (hasVisibleCoords) {
          console.log('Auto-fitting to routes...');
          fitToRoutes();
        } else {
          console.log('No visible coordinates found for auto-fit');
        }
      }, 800); // Increased from 300ms to 800ms for better rendering

      return () => clearTimeout(timer);
    }
  }, [routes, isMapReady, autoFitRoutes, fitOnRoutesChange, fitToRoutes]);
};

/**
 * Auto-follow current location during tracking
 */
export const useMapAutoFollow = (
  liveTracking: LiveTrackingConfig | undefined,
  mapRef: React.RefObject<MapView | null>,
) => {
  useEffect(() => {
    if (!mapRef.current || !liveTracking?.isFollowing) return;

    if (liveTracking.currentLocation) {
      mapRef.current.animateToRegion(
        {
          ...liveTracking.currentLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        ANIMATION_DURATIONS.regionChange,
      );
    }
  }, [liveTracking?.currentLocation, liveTracking?.isFollowing, mapRef]);
};
