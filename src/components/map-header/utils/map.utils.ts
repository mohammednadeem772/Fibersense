import { MapRoute } from '../types/map.types';
import { LatLng } from 'react-native-maps';

export const calculateZoomLevel = (region: any): number => {
  const oneDegreeOfLongitudeInMeters = 111.32 * Math.cos((region.latitude * Math.PI) / 180);
  const angularDistance = region.longitudeDelta;
  const distanceInMeters = angularDistance * oneDegreeOfLongitudeInMeters;
  const zoomLevel = 16 - Math.log2(distanceInMeters / 256);
  return Math.max(0, Math.min(zoomLevel, 28));
};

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

export const getAllCoordinates = (
  routes: MapRoute[] = [],
  liveTracking: any = null,
  capturedMedia: any[] = [],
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

export const getStatusMessage = (
  routes: MapRoute[] = [],
  liveTracking: any = null,
  capturedMedia: any[] = [],
): string => {
  if (liveTracking?.isTracking) {
    return `Tracking: ${liveTracking.trackedPoints?.length || 0} points`;
  }
  if (routes.length > 0) {
    return `Routes: ${routes.length}`;
  }
  if (capturedMedia.length > 0) {
    return `Media: ${capturedMedia.length}`;
  }
  return 'Ready';
};
