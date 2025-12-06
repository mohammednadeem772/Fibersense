// utils/map.utils.ts
import { Region } from 'react-native-maps';
import {
  MapRoute,
  CapturedMedia,
  LiveTrackingConfig,
} from '../types/map.types';
import { LatLng } from 'react-native-maps';
import { COORDINATE_SAMPLING } from '../constants/map.constants';

/**
 * Calculate zoom level from region
 */
export const calculateZoomLevel = (region: Region): number => {
  return Math.round(Math.log(360 / region.longitudeDelta) / Math.LN2);
};

// Add validation helper function:
export const validateCoordinates = (coords: any[]): boolean => {
  if (!coords || coords.length === 0) return false;

  return coords.some(
    coord =>
      coord &&
      typeof coord.latitude === 'number' &&
      typeof coord.longitude === 'number' &&
      !isNaN(coord.latitude) &&
      !isNaN(coord.longitude) &&
      Math.abs(coord.latitude) <= 90 &&
      Math.abs(coord.longitude) <= 180 &&
      !(coord.latitude === 0 && coord.longitude === 0), // Skip (0,0) coordinates
  );
};

/**
 * Get all visible route coordinates
 */
export const getVisibleRouteCoordinates = (routes: MapRoute[]): LatLng[] => {
  const coords: LatLng[] = [];
  routes.forEach(route => {
    if (route.isVisible !== false && route.coords) {
      route.coords.forEach(coord => {
        coords.push({ latitude: coord.latitude, longitude: coord.longitude });
      });
    }
  });
  return coords;
};

/**
 * Get all coordinates from routes, tracking, and media
 */
export const getAllCoordinates = (
  routes: MapRoute[] = [],
  liveTracking?: LiveTrackingConfig,
  capturedMedia: CapturedMedia[] = [],
): LatLng[] => {
  const coords: LatLng[] = [];

  // Add route coordinates
  routes.forEach(route => {
    if (route.isVisible !== false && route.coords) {
      route.coords.forEach(coord => {
        coords.push({ latitude: coord.latitude, longitude: coord.longitude });
      });
    }
  });

  // Add tracked points
  if (liveTracking?.trackedPoints) {
    liveTracking.trackedPoints.forEach((point: LatLng) => {
      coords.push({ latitude: point.latitude, longitude: point.longitude });
    });
  }

  // Add current location
  if (liveTracking?.currentLocation) {
    coords.push({
      latitude: liveTracking.currentLocation.latitude,
      longitude: liveTracking.currentLocation.longitude,
    });
  }

  // Add media locations
  capturedMedia.forEach(media => {
    if (media.location) {
      coords.push({
        latitude: media.location.latitude,
        longitude: media.location.longitude,
      });
    }
  });

  return coords;
};

/**
 * Get status message based on current state
 */
export const getStatusMessage = (
  routes: MapRoute[] = [],
  liveTracking?: LiveTrackingConfig,
  capturedMedia: CapturedMedia[] = [],
): string => {
  if (liveTracking?.isTracking) {
    return `Tracking: ${liveTracking.trackedPoints?.length || 0} points`;
  }
  if (capturedMedia.length > 0) {
    return `Media: ${capturedMedia.length} items`;
  }
  if (routes.length > 0) {
    return `Routes: ${routes.length}`;
  }
  return 'Ready';
};

/**
 * Sample coordinates for performance optimization
 * Reduces coordinate count for large routes while maintaining shape
 */
export const sampleCoordinates = (coords: LatLng[]): LatLng[] => {
  if (coords.length <= COORDINATE_SAMPLING.threshold) {
    return coords;
  }

  const result: LatLng[] = [];
  const step = Math.floor(coords.length / COORDINATE_SAMPLING.targetCount);

  // Always include first point
  result.push(coords[0]);

  // Sample intermediate points
  for (let i = step; i < coords.length - 1; i += step) {
    result.push(coords[i]);
  }

  // Always include last point
  if (coords.length > 1) {
    result.push(coords[coords.length - 1]);
  }

  return result;
};
