// hooks/useLiveTracking.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, Alert } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { useLiveLocation } from './useLiveLocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LOCATION_KEY } from '../utils/helper';

interface UseLiveTrackingProps {
  routeId: string;
  autoStart?: boolean;
  updateInterval?: number;
  enableHighAccuracy?: boolean;
  distanceFilter?: number;
}

interface Coordinate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp?: number;
}

interface TrackingStats {
  pointsCount: number;
  duration: number;
  averageAccuracy: number;
  startTime: number | null;
  lastUpdate: number | null;
  status: 'idle' | 'searching' | 'tracking' | 'error';
}

export const useLiveTracking = ({
  routeId,
  autoStart = false,
  updateInterval = 5000,
  enableHighAccuracy = true,
  distanceFilter = 5,
}: UseLiveTrackingProps) => {
  const { isReady, location: liveLocation } = useLiveLocation(); // permissions handled here

  const [isTracking, setIsTracking] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Coordinate | null>(
    null,
  );
  const [trackedPoints, setTrackedPoints] = useState<Coordinate[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [trackingStats, setTrackingStats] = useState<TrackingStats>({
    pointsCount: 0,
    duration: 0,
    averageAccuracy: 0,
    startTime: null,
    lastUpdate: null,
    status: 'idle',
  });

  const watchIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const statsIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastLocationRef = useRef<Coordinate | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    console.log('liveLocation--track', liveLocation);
    if (!liveLocation) return;

    const saveLocation = async () => {
      try {
        await AsyncStorage.setItem(
          LOCATION_KEY,
          JSON.stringify({
            latitude: liveLocation.latitude,
            longitude: liveLocation.longitude,
          }),
        );
        console.log('📍 Location saved to storage:', liveLocation);
      } catch (error) {
        console.error('Error saving location:', error);
      }
    };

    saveLocation();
  }, [liveLocation]);

  // Haversine distance
  const calculateDistance = useCallback(
    (coord1: Coordinate, coord2: Coordinate): number => {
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
      } catch {
        return 0;
      }
    },
    [],
  );

  const updateTrackingStats = useCallback((updates: Partial<TrackingStats>) => {
    if (!mountedRef.current) return;
    setTrackingStats(prev => ({ ...prev, ...updates }));
  }, []);

  const handleLocationUpdate = useCallback(
    (position: any) => {
      if (!mountedRef.current) return;

      const { latitude, longitude, accuracy, altitude, heading, speed } =
        position.coords;
      const newCoord: Coordinate = {
        latitude,
        longitude,
        accuracy: accuracy ?? 0,
        altitude: altitude ?? null,
        heading: heading ?? null,
        speed: speed ?? null,
        timestamp: position.timestamp || Date.now(),
      };

      setCurrentLocation(newCoord);
      lastLocationRef.current = newCoord;

      setTrackedPoints(prev => {
        const updatedPoints = [...prev, newCoord];

        if (prev.length > 0) {
          const distance = calculateDistance(prev[prev.length - 1], newCoord);
          if (distance > 0) setTotalDistance(prevDist => prevDist + distance);
        }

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
    },
    [calculateDistance, updateTrackingStats],
  );

  const handleLocationError = useCallback(
    (error: any) => {
      if (!mountedRef.current) return;
      console.warn('Location error:', error.code, error.message);
      updateTrackingStats({ status: 'searching' });
    },
    [updateTrackingStats],
  );

  const startStatsTimer = useCallback(() => {
    stopStatsTimer();
    statsIntervalRef.current = setInterval(() => {
      if (startTimeRef.current && mountedRef.current) {
        updateTrackingStats({
          duration: Math.floor((Date.now() - startTimeRef.current) / 1000),
        });
      }
    }, 1000);
  }, [updateTrackingStats]);

  const stopStatsTimer = useCallback(() => {
    if (statsIntervalRef.current) {
      clearInterval(statsIntervalRef.current);
      statsIntervalRef.current = null;
    }
  }, []);

  const startLiveTracking = useCallback(async (): Promise<boolean> => {
    console.log(
      'isTracking',
      isTracking,
      'liveLocation',
      liveLocation,
      'isReady',
      isReady,
    );
    if (isTracking) {
      console.log('📍 Tracking already active');
      return true;
    }

    if (!isReady || !liveLocation) {
      console.warn('📍 Cannot start tracking - location unavailable');
      return false; // Return false instead of showing alert
    }
    return new Promise(resolve => {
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

        // Get initial position
        Geolocation.getCurrentPosition(
          position => {
            handleLocationUpdate(position);

            // Start watching position after initial fix
            const watchId = Geolocation.watchPosition(
              handleLocationUpdate,
              handleLocationError,
              {
                enableHighAccuracy,
                distanceFilter,
                interval: updateInterval,
                fastestInterval: Math.floor(updateInterval / 2),
              },
            );

            watchIdRef.current = watchId;
            startStatsTimer();
            console.log('📍 Live tracking started successfully');
            resolve(true);
          },
          error => {
            handleLocationError(error);
            console.warn('📍 Failed to get initial position');
            resolve(false);
          },
          {
            enableHighAccuracy,
            timeout: 15000,
            maximumAge: 10000,
          },
        );
      } catch (error) {
        console.error('📍 Error starting live tracking:', error);
        resolve(false);
      }
    });

    // startTimeRef.current = Date.now();
    // setIsTracking(true);
    // setTrackedPoints([]);
    // setTotalDistance(0);
    // updateTrackingStats({
    //   pointsCount: 0,
    //   duration: 0,
    //   averageAccuracy: 0,
    //   startTime: Date.now(),
    //   status: 'searching',
    // });

    // // initial position
    // Geolocation.getCurrentPosition(handleLocationUpdate, handleLocationError, {
    //   enableHighAccuracy,
    //   timeout: 15000,
    //   maximumAge: 10000,
    // });

    // // watch position
    // const watchId = Geolocation.watchPosition(
    //   handleLocationUpdate,
    //   handleLocationError,
    //   {
    //     enableHighAccuracy,
    //     distanceFilter,
    //     interval: updateInterval,
    //     fastestInterval: Math.floor(updateInterval / 2),
    //   },
    // );
    // watchIdRef.current = watchId;
    // startStatsTimer();
  }, [
    isTracking,
    liveLocation,
    isReady,
    updateTrackingStats,
    handleLocationUpdate,
    handleLocationError,
    enableHighAccuracy,
    distanceFilter,
    updateInterval,
    startStatsTimer,
  ]);

  const stopLiveTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    stopStatsTimer();
    setIsTracking(false);
    setIsFollowing(false);
    updateTrackingStats({ status: 'idle' });
  }, [stopStatsTimer, updateTrackingStats]);

  const toggleFollow = useCallback(() => setIsFollowing(prev => !prev), []);

  const getCurrentPosition = useCallback((): Promise<Coordinate> => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            heading: position.coords.heading,
            speed: position.coords.speed,
            timestamp: position.timestamp,
          });
        },
        error => reject(new Error(`Location error: ${error.message}`)),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
      );
    });
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (watchIdRef.current !== null)
        Geolocation.clearWatch(watchIdRef.current);
      stopStatsTimer();
    };
  }, [stopStatsTimer]);

  useEffect(() => {
    if (autoStart) startLiveTracking();
  }, [autoStart, startLiveTracking]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        nextAppState === 'active' &&
        isTracking &&
        watchIdRef.current === null
      )
        startLiveTracking();
    });
    return () => subscription.remove();
  }, [isTracking, startLiveTracking]);

  return {
    isTracking,
    isFollowing,
    currentLocation,
    trackedPoints,
    totalDistance,
    trackingStats,
    startLiveTracking,
    stopLiveTracking,
    toggleFollow,
    getCurrentPosition,
    routeId,
    updateInterval,
  };
};
