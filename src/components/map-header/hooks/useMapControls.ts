import { useCallback, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import MapView, { LatLng, Region } from 'react-native-maps';
import { MapRoute, LiveTrackingConfig, CapturedMedia } from '../types/map.types';
import { calculateZoomLevel, getVisibleRouteCoordinates, getAllCoordinates } from '../utils/map.utils';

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
  const [zoomLevel, setZoomLevel] = useState(calculateZoomLevel(initialRegion));
  const [showControls, setShowControls] = useState(true);

  const fitToRoutes = useCallback(() => {
    if (!mapRef.current || routes.length === 0) {
      Alert.alert('Info', 'No routes available to fit');
      return;
    }

    const coordinates = getVisibleRouteCoordinates(routes);
    if (coordinates.length === 0) {
      Alert.alert('Info', 'No visible route coordinates');
      return;
    }

    mapRef.current.fitToCoordinates(coordinates, {
      edgePadding: autoFitPadding,
      animated: true,
    });
  }, [routes, autoFitPadding, mapRef]);

  const fitToAll = useCallback(() => {
    if (!mapRef.current) return;
    const allCoordinates = getAllCoordinates(routes, liveTracking, capturedMedia);
    if (allCoordinates.length === 0) {
      Alert.alert('Info', 'No content available to fit');
      return;
    }

    mapRef.current.fitToCoordinates(allCoordinates, {
      edgePadding: autoFitPadding,
      animated: true,
    });
  }, [routes, liveTracking, capturedMedia, autoFitPadding, mapRef]);

  const zoomIn = useCallback(() => {
    if (zoomLevel >= maxZoomLevel) {
      Alert.alert('Info', 'Maximum zoom level reached');
      return;
    }
    mapRef.current?.getCamera().then(camera => {
      const newCamera = { ...camera, zoom: camera.zoom ? camera.zoom + 1 : 1 };
      mapRef.current?.animateCamera(newCamera, { duration: 300 });
      setZoomLevel(prev => prev + 1);
    });
  }, [zoomLevel, maxZoomLevel, mapRef]);

  const zoomOut = useCallback(() => {
    if (zoomLevel <= minZoomLevel) {
      Alert.alert('Info', 'Minimum zoom level reached');
      return;
    }
    mapRef.current?.getCamera().then(camera => {
      const newCamera = { ...camera, zoom: camera.zoom ? camera.zoom - 1 : 1 };
      mapRef.current?.animateCamera(newCamera, { duration: 300 });
      setZoomLevel(prev => prev - 1);
    });
  }, [zoomLevel, minZoomLevel, mapRef]);

  const resetView = useCallback(() => {
    mapRef.current?.animateToRegion(initialRegion, 300);
    setZoomLevel(calculateZoomLevel(initialRegion));
  }, [initialRegion, mapRef]);

  const goToCurrentLocation = useCallback(() => {
    if (!mapRef.current) return;
    if (liveTracking?.currentLocation) {
      mapRef.current.animateToRegion(
        {
          ...liveTracking.currentLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500,
      );
    }
  }, [liveTracking?.currentLocation, mapRef]);

  const fitToLiveTrack = useCallback(() => {
    if (!mapRef.current || !liveTracking?.trackedPoints?.length) {
      Alert.alert('Info', 'No tracked points');
      return;
    }
    mapRef.current.fitToCoordinates(liveTracking.trackedPoints, {
      edgePadding: autoFitPadding,
      animated: true,
    });
  }, [liveTracking?.trackedPoints, autoFitPadding, mapRef]);

  const fitToCapturedMedia = useCallback(() => {
    if (!mapRef.current || capturedMedia.length === 0) {
      Alert.alert('Info', 'No captured media');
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

  const toggleControls = useCallback(() => {
    setShowControls(prev => !prev);
  }, []);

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

export const useMapInteractions = (
  liveTracking?: LiveTrackingConfig,
  onMapPress?: (event: any) => void,
  onManualPointAdd?: (coordinate: LatLng) => void,
) => {
  const [lastTap, setLastTap] = useState<number | null>(null);

  const handleMapPress = useCallback(
    (event: any) => {
      onMapPress?.(event);
      const now = Date.now();
      if (lastTap && now - lastTap < 300) {
        const { coordinate } = event.nativeEvent;
        if (liveTracking?.isTracking) {
          Alert.alert('Add Manual Point', 'Add tracking point here?', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Add',
              onPress: () => {
                liveTracking.onAddManualPoint?.(coordinate);
                onManualPointAdd?.(coordinate);
              },
            },
          ]);
        }
      }
      setLastTap(now);
    },
    [onMapPress, liveTracking, lastTap, onManualPointAdd],
  );

  return { handleMapPress };
};

export const useMapAutoFit = (
  isMapReady: boolean,
  routes: MapRoute[],
  autoFitRoutes: boolean,
  fitOnRoutesChange: boolean,
  fitToRoutes: () => void,
) => {
  useEffect(() => {
    if (isMapReady && routes.length > 0 && (autoFitRoutes || fitOnRoutesChange)) {
      const timer = setTimeout(() => {
        fitToRoutes();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [routes, isMapReady, autoFitRoutes, fitOnRoutesChange, fitToRoutes]);
};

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
        500,
      );
    }
  }, [liveTracking?.currentLocation, liveTracking?.isFollowing, mapRef]);
};
