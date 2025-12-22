// hooks/useMapControls.ts
import { useCallback, useState } from 'react';
import MapView, { Region } from 'react-native-maps';
import {
  MapRoute,
  LiveTrackingConfig,
  CapturedMedia,
} from '../types/map.types';
import {
  calculateZoomLevel,
  getVisibleRouteCoordinates,
  getAllCoordinates,
} from '../utils/map.utils';
import { ANIMATION_DURATIONS } from '../constants/map.constants';
import { useAlert } from '../../AlertProvider';
import { useToast } from '../../Toast';

interface UseMapControlsProps {
  mapRef: React.RefObject<MapView | null>;
  initialRegion: Region;
  routes: MapRoute[];
  liveTracking?: LiveTrackingConfig;
  capturedMedia: CapturedMedia[];
  autoFitPadding: { top: number; right: number; bottom: number; left: number };
  minZoomLevel: number;
  maxZoomLevel: number;
}

export const useMapControls = ({
  mapRef,
  initialRegion,
  routes,
  liveTracking,
  capturedMedia,
  autoFitPadding,
  minZoomLevel,
  maxZoomLevel,
}: UseMapControlsProps) => {
  const { showAlert } = useAlert();
  const { showToast } = useToast();
  const [zoomLevel, setZoomLevel] = useState(calculateZoomLevel(initialRegion));
  const [showControls, setShowControls] = useState(true);

  // Fit to all routes
  // Update fitToRoutes function to prevent immediate alert:
  const fitToRoutes = useCallback(() => {
    if (!mapRef.current) {
      console.log('Map ref not available');
      return;
    }

    // Small delay to prevent alert if routes are still loading
    setTimeout(() => {
      const visibleRoutes = routes.filter(route => route.isVisible !== false);

      const coordinates = getVisibleRouteCoordinates(routes);
      if (coordinates.length === 0) {
        // Check if coordinates are actually invalid or just not loaded yet
        const hasInvalidCoords = visibleRoutes.some(
          route =>
            route.coords &&
            route.coords.length > 0 &&
            route.coords.every(
              coord => coord.latitude === 0 && coord.longitude === 0,
            ),
        );

        if (hasInvalidCoords) {
          showAlert('Info', 'Route coordinates appear to be invalid (0,0)');
        } else {
          showAlert('Info', 'No visible route coordinates');
        }
        return;
      }

      try {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: autoFitPadding,
          animated: true,
        });
      } catch (error) {
        console.error('Error fitting to coordinates:', error);
      }
    }, 100); // 100ms delay
  }, [routes, autoFitPadding, mapRef]);

  // Fit to everything (routes + tracking + media)
  const fitToAll = useCallback(() => {
    if (!mapRef.current) return;

    const allCoordinates = getAllCoordinates(
      routes,
      liveTracking,
      capturedMedia,
    );
    if (allCoordinates.length === 0) {
      showAlert('Info', 'No content available to fit');
      return;
    }

    mapRef.current.fitToCoordinates(allCoordinates, {
      edgePadding: autoFitPadding,
      animated: true,
    });
  }, [routes, liveTracking, capturedMedia, autoFitPadding, mapRef]);

  // Zoom in
  const zoomIn = useCallback(() => {
    if (zoomLevel >= maxZoomLevel) {
      showAlert('Info', 'Maximum zoom level reached');
      return;
    }

    mapRef.current?.getCamera().then(camera => {
      const newCamera = {
        ...camera,
        zoom: camera.zoom ? camera.zoom + 1 : 1,
      };
      mapRef.current?.animateCamera(newCamera, {
        duration: ANIMATION_DURATIONS.mapMove,
      });
      setZoomLevel(prev => prev + 1);
    });
  }, [zoomLevel, maxZoomLevel, mapRef]);

  // Zoom out
  const zoomOut = useCallback(() => {
    if (zoomLevel <= minZoomLevel) {
      showAlert('Info', 'Minimum zoom level reached');
      return;
    }

    mapRef.current?.getCamera().then(camera => {
      const newCamera = {
        ...camera,
        zoom: camera.zoom ? camera.zoom - 1 : 1,
      };
      mapRef.current?.animateCamera(newCamera, {
        duration: ANIMATION_DURATIONS.mapMove,
      });
      setZoomLevel(prev => prev - 1);
    });
  }, [zoomLevel, minZoomLevel, mapRef]);

  // Reset to initial view
  const resetView = useCallback(() => {
    mapRef.current?.animateToRegion(initialRegion, ANIMATION_DURATIONS.mapMove);
    setZoomLevel(calculateZoomLevel(initialRegion));
  }, [initialRegion, mapRef]);

  // Go to current location
  const goToCurrentLocation = useCallback(() => {
    if (!mapRef.current) return;

    if (liveTracking?.currentLocation) {
      mapRef.current.animateToRegion(
        {
          ...liveTracking.currentLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        ANIMATION_DURATIONS.regionChange,
      );
    } else {
      showAlert('Info', 'Current location not available');
    }
  }, [liveTracking?.currentLocation, mapRef]);

  // Fit to live tracking points
  const fitToLiveTrack = useCallback(() => {
    if (!mapRef.current || !liveTracking?.trackedPoints?.length) {
      showAlert('Info', 'No tracked points available');
      return;
    }

    mapRef.current.fitToCoordinates(liveTracking.trackedPoints, {
      edgePadding: autoFitPadding,
      animated: true,
    });
  }, [liveTracking?.trackedPoints, autoFitPadding, mapRef]);

  // Fit to captured media
  const fitToCapturedMedia = useCallback(() => {
    if (!mapRef.current || capturedMedia.length === 0) {
      showAlert('Info', 'No captured media available');
      return;
    }

    const mediaCoords = capturedMedia.map(m => ({
      latitude: m.location.latitude,
      longitude: m.location.longitude,
    }));

    mapRef.current.fitToCoordinates(mediaCoords, {
      edgePadding: autoFitPadding,
      animated: true,
    });
  }, [capturedMedia, autoFitPadding, mapRef]);

  // Toggle controls visibility
  const toggleControls = useCallback(() => {
    setShowControls(prev => !prev);
  }, []);

  // Handle region change
  const handleRegionChange = useCallback((region: Region) => {
    setZoomLevel(calculateZoomLevel(region));
  }, []);

  return {
    zoomLevel,
    showControls,
    fitToRoutes,
    fitToLiveTrack,
    fitToCapturedMedia,
    fitToAll,
    zoomIn,
    zoomOut,
    resetView,
    goToCurrentLocation,
    toggleControls,
    handleRegionChange,
  };
};
