// hooks/useLiveTrackingGPS.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMapGPS } from './useMapGPS';
import { GPSLocation } from './useGPS';
import { LOCATION_KEY } from '../../../storage/storageKeys';

interface UseLiveTrackingGPSProps {
  routeId: number | null;
  autoStart?: boolean;
  updateInterval?: number;
  distanceFilter?: number;
}

interface TrackingStats {
  pointsCount: number;
  duration: number;
  averageAccuracy: number;
  startTime: number | null;
  lastUpdate: number | null;
  status: 'idle' | 'searching' | 'tracking' | 'error';
}

export const useLiveTrackingGPS = ({
  routeId,
  autoStart = false,
  updateInterval = 1000,
  distanceFilter = 2,
}: UseLiveTrackingGPSProps) => {
  // ✅ Use existing GPS infrastructure
  const gps = useMapGPS({
    autoCheck: true,
    requestOnMount: false,
    highAccuracy: true,
    watchPosition: false, // We'll manage watching ourselves for tracking
    distanceFilter,
  });

  // Tracking-specific state
  const [isTracking, setIsTracking] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [trackedPoints, setTrackedPoints] = useState<GPSLocation[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [trackingStats, setTrackingStats] = useState<TrackingStats>({
    pointsCount: 0,
    duration: 0,
    averageAccuracy: 0,
    startTime: null,
    lastUpdate: null,
    status: 'idle',
  });

  const startTimeRef = useRef<number | null>(null);
  const statsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastLocationRef = useRef<GPSLocation | null>(null);
  const mountedRef = useRef(true);

  // Save location to AsyncStorage when GPS updates
  useEffect(() => {
    if (!gps.currentLocation) return;

    const saveLocation = async () => {
      try {
        await AsyncStorage.setItem(
          LOCATION_KEY,
          JSON.stringify({
            latitude: gps.currentLocation!.latitude,
            longitude: gps.currentLocation!.longitude,
          }),
        );
        console.log('📍 Location saved to storage:', gps.currentLocation);
      } catch (error) {
        console.error('Error saving location:', error);
      }
    };

    saveLocation();
  }, [gps.currentLocation]);

  // Haversine distance calculation
  const calculateDistance = useCallback(
    (coord1: GPSLocation, coord2: GPSLocation): number => {
      try {
        const R = 6371e3;
        const φ1 = (coord1.latitude * Math.PI) / 180;
        const φ2 = (coord2.latitude * Math.PI) / 180;
        const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
        const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

        const a =
          Math.sin(Δφ / 2) ** 2 +
          Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
      } catch (error) {
        console.error('Distance calculation error:', error);
        return 0;
      }
    },
    [],
  );

  // Update tracking stats
  const updateTrackingStats = useCallback((updates: Partial<TrackingStats>) => {
    if (!mountedRef.current) return;
    setTrackingStats(prev => ({ ...prev, ...updates }));
  }, []);

  // Handle location updates during tracking
  useEffect(() => {
    if (!isTracking || !gps.currentLocation) return;

    const newLocation = gps.currentLocation;
    console.log('📍 New tracking coordinate:', newLocation);

    lastLocationRef.current = newLocation;

    setTrackedPoints(prev => {
      const updatedPoints = [...prev, newLocation];

      // Calculate distance if we have previous points
      if (prev.length > 0) {
        const distance = calculateDistance(prev[prev.length - 1], newLocation);
        if (distance > 0) {
          setTotalDistance(prevDist => prevDist + distance);
        }
      }

      // Calculate average accuracy
      const avgAccuracy =
        updatedPoints.reduce((sum, p) => sum + (p.accuracy || 0), 0) /
        updatedPoints.length;

      updateTrackingStats({
        pointsCount: updatedPoints.length,
        averageAccuracy: avgAccuracy,
        lastUpdate: Date.now(),
        status: 'tracking',
      });

      return updatedPoints;
    });
  }, [isTracking, gps.currentLocation, calculateDistance, updateTrackingStats]);

  // Stop stats timer
  const stopStatsTimer = useCallback(() => {
    if (statsIntervalRef.current) {
      clearInterval(statsIntervalRef.current);
      statsIntervalRef.current = null;
    }
  }, []);

  // Start stats timer
  const startStatsTimer = useCallback(() => {
    if (statsIntervalRef.current) {
      clearInterval(statsIntervalRef.current);
    }

    statsIntervalRef.current = setInterval(() => {
      if (startTimeRef.current && mountedRef.current) {
        const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setTrackingStats(prev => ({ ...prev, duration }));
      }
    }, 1000);
  }, []);

  // Start live tracking
  const startLiveTracking = useCallback(async (): Promise<boolean> => {
    console.log('📍 Starting tracking...', {
      isTracking,
      hasPermission: gps.hasPermission,
      isLocationEnabled: gps.isLocationEnabled,
    });

    if (isTracking) {
      console.log('📍 Tracking already active');
      return true;
    }

    // ✅ Check GPS permissions using existing infrastructure
    if (!gps.hasPermission) {
      console.log('📍 Requesting GPS permission...');
      const granted = await gps.requestPermission();
      if (!granted) {
        console.warn('📍 GPS permission denied');
        updateTrackingStats({ status: 'error' });
        return false;
      }
    }

    // ✅ Check if location services are enabled
    if (!gps.isLocationEnabled) {
      console.warn('📍 Location services disabled');
      updateTrackingStats({ status: 'error' });
      return false;
    }

    try {
      startTimeRef.current = Date.now();
      setIsTracking(true);
      setTrackedPoints([]);
      setTotalDistance(0);

      updateTrackingStats({
        pointsCount: 0,
        duration: 0,
        averageAccuracy: 0,
        startTime: Date.now(),
        status: 'searching',
      });

      // ✅ Get initial position using existing GPS hook
      const initialLocation = await gps.getCurrentLocation();

      if (!initialLocation) {
        console.warn('📍 Failed to get initial position');
        setIsTracking(false);
        updateTrackingStats({ status: 'error' });
        return false;
      }

      // Add initial point
      setTrackedPoints([initialLocation]);
      lastLocationRef.current = initialLocation;

      // ✅ Start watching position using existing GPS infrastructure
      gps.startWatching();
      startStatsTimer();

      console.log('📍 Live tracking started successfully');
      updateTrackingStats({ status: 'tracking' });
      return true;
    } catch (error) {
      console.error('📍 Error starting live tracking:', error);
      setIsTracking(false);
      updateTrackingStats({ status: 'error' });
      return false;
    }
  }, [isTracking, gps, updateTrackingStats, startStatsTimer]);

  // Stop live tracking
  const stopLiveTracking = useCallback(() => {
    console.log('📍 Stopping tracking...');

    // ✅ Stop GPS watching using existing infrastructure
    gps.stopWatching();
    stopStatsTimer();

    setIsTracking(false);
    setIsFollowing(false);
    updateTrackingStats({ status: 'idle' });
  }, [gps, stopStatsTimer, updateTrackingStats]);

  // Toggle follow mode
  const toggleFollow = useCallback(() => {
    setIsFollowing(prev => !prev);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      gps.stopWatching();
      stopStatsTimer();
    };
  }, [gps, stopStatsTimer]);

  // Auto-start tracking
  useEffect(() => {
    if (
      autoStart &&
      gps.hasPermission &&
      gps.isLocationEnabled &&
      !isTracking
    ) {
      startLiveTracking();
    }
  }, [
    autoStart,
    gps.hasPermission,
    gps.isLocationEnabled,
    isTracking,
    startLiveTracking,
  ]);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && isTracking) {
        console.log('📍 App became active, ensuring tracking is running');
        // GPS hook already handles this, but we can restart tracking if needed
        if (!gps.currentLocation) {
          startLiveTracking();
        }
      }
    });

    return () => subscription.remove();
  }, [isTracking, gps.currentLocation, startLiveTracking]);

  return {
    // GPS Infrastructure (from useMapGPS)
    ...gps,

    // Tracking-specific state
    isTracking,
    isFollowing,
    trackedPoints,
    totalDistance,
    trackingStats,

    // Tracking-specific actions
    startLiveTracking,
    stopLiveTracking,
    toggleFollow,

    // Route info
    routeId,
    updateInterval,
  };
};
