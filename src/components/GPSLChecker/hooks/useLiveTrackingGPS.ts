// hooks/useLiveTrackingGPS.ts - Fixed Stale Closure Issues
import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import { useMapGPS } from './useMapGPS';
import { GPSLocation } from './useGPS';
import { LOCATION_KEY } from '../../../storage/storageKeys';
import {
  GPS_CONFIG,
  getGeolocationConfig,
  isValidGPSPoint,
} from '../../../config/gps.config';

interface UseLiveTrackingGPSProps {
  routeId: number | null;
  autoStart?: boolean;
  updateInterval?: number;
  distanceFilter?: number;
}

const DEFAULT_UPDATE_INTERVAL = GPS_CONFIG.TRACKING.UPDATE_INTERVAL;
const DEFAULT_DISTANCE_FILTER = GPS_CONFIG.TRACKING.DISTANCE_FILTER;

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
  updateInterval = DEFAULT_UPDATE_INTERVAL,
  distanceFilter = DEFAULT_DISTANCE_FILTER,
}: UseLiveTrackingGPSProps) => {
  const gps = useMapGPS({
    autoCheck: true,
    requestOnMount: false,
    highAccuracy: true,
    watchPosition: false,
    distanceFilter,
  });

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
  const trackingWatchIdRef = useRef<number | null>(null);
  const updateCountRef = useRef(0);

  // ✅ FIX: Add ref to track isTracking state to avoid stale closures
  const isTrackingRef = useRef(false);

  // ✅ FIX: Keep ref in sync with state
  useEffect(() => {
    isTrackingRef.current = isTracking;
  }, [isTracking]);

  const saveLocationToStorage = useCallback(async (location: GPSLocation) => {
    try {
      await AsyncStorage.setItem(
        LOCATION_KEY,
        JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
          timestamp: location.timestamp,
        }),
      );
    } catch (error) {
      console.error('❌ Error saving location:', error);
    }
  }, []);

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
        console.error('❌ Distance calculation error:', error);
        return 0;
      }
    },
    [],
  );

  const updateTrackingStats = useCallback((updates: Partial<TrackingStats>) => {
    if (!mountedRef.current) return;
    setTrackingStats(prev => ({ ...prev, ...updates }));
  }, []);

  const startStatsTimer = useCallback(() => {
    if (statsIntervalRef.current) {
      clearInterval(statsIntervalRef.current);
    }

    statsIntervalRef.current = setInterval(() => {
      if (startTimeRef.current && mountedRef.current) {
        const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setTrackingStats(prev => ({ ...prev, duration }));
      }
    }, GPS_CONFIG.UI.STATS_UPDATE_INTERVAL);
  }, []);

  const stopStatsTimer = useCallback(() => {
    if (statsIntervalRef.current) {
      clearInterval(statsIntervalRef.current);
      statsIntervalRef.current = null;
    }
  }, []);

  // ✅ FIXED: Process location with ref-based tracking check
  const processLocationUpdate = useCallback(
    (newLocation: GPSLocation) => {
      updateCountRef.current += 1;

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`🔔 GPS UPDATE #${updateCountRef.current}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 New Location:', {
        lat: newLocation.latitude.toFixed(6),
        lng: newLocation.longitude.toFixed(6),
        accuracy: newLocation.accuracy?.toFixed(1) + 'm',
        timestamp: new Date(newLocation.timestamp).toLocaleTimeString(),
      });

      // ✅ FIX: Use ref instead of state to avoid stale closure
      if (!isTrackingRef.current || !mountedRef.current) {
        console.log('⚠️ SKIPPED: Not tracking or unmounted');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        return;
      }

      // Validate GPS point
      const isValid = isValidGPSPoint(
        newLocation,
        lastLocationRef.current || undefined,
      );
      console.log('✅ Validation Result:', isValid);

      if (!isValid) {
        console.log('❌ REJECTED: Invalid GPS point');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        return;
      }

      // Save to storage
      saveLocationToStorage(newLocation);

      // Calculate distance if we have a previous point
      if (lastLocationRef.current) {
        const distance = calculateDistance(
          lastLocationRef.current,
          newLocation,
        );
        const minDistance = Math.max(
          distanceFilter,
          GPS_CONFIG.VALIDATION.MIN_DISTANCE_BETWEEN_POINTS,
        );

        console.log('📏 Distance Check:', {
          distanceFromLast: distance.toFixed(2) + 'm',
          minRequired: minDistance + 'm',
          willAdd: distance >= minDistance,
        });

        if (distance < minDistance) {
          console.log('⏭️ SKIPPED: Distance too small');
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
          return;
        }

        if (distance > 0) {
          setTotalDistance(prev => {
            const newTotal = prev + distance;
            console.log('📈 Distance Updated:', {
              added: distance.toFixed(2) + 'm',
              total: newTotal.toFixed(2) + 'm',
            });
            return newTotal;
          });
        }
      } else {
        console.log('ℹ️ First point - no distance calculation');
      }

      lastLocationRef.current = newLocation;

      // ✅ Add to tracked points
      setTrackedPoints(prev => {
        const updatedPoints = [...prev, newLocation];

        const avgAccuracy =
          updatedPoints.reduce((sum, p) => sum + (p.accuracy || 0), 0) /
          updatedPoints.length;

        updateTrackingStats({
          pointsCount: updatedPoints.length,
          averageAccuracy: avgAccuracy,
          lastUpdate: Date.now(),
          status: 'tracking',
        });

        console.log('✅ POINT ADDED!');
        console.log('📊 Updated Stats:', {
          totalPoints: updatedPoints.length,
          avgAccuracy: avgAccuracy.toFixed(1) + 'm',
        });
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        return updatedPoints;
      });
    },
    [
      // ✅ FIX: Removed isTracking and trackedPoints.length from dependencies
      distanceFilter,
      calculateDistance,
      updateTrackingStats,
      saveLocationToStorage,
    ],
  );

  const getInitialPositionWithRetry = useCallback(
    async (
      maxAttempts = GPS_CONFIG.RETRY.MAX_ATTEMPTS,
    ): Promise<GPSLocation | null> => {
      console.log(
        '🎯 Getting initial position (max attempts:',
        maxAttempts + ')',
      );

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          console.log(`📍 Attempt ${attempt}/${maxAttempts}...`);

          const location = await new Promise<GPSLocation | null>(resolve => {
            const timeoutId = setTimeout(() => {
              console.log('⏱️ Attempt', attempt, 'timed out');
              resolve(null);
            }, GPS_CONFIG.TIMEOUT.RETRY);

            const geoConfig =
              attempt === 1
                ? getGeolocationConfig('initial')
                : getGeolocationConfig('retry');

            Geolocation.getCurrentPosition(
              position => {
                clearTimeout(timeoutId);
                const loc: GPSLocation = {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  accuracy: position.coords.accuracy,
                  altitude: position.coords.altitude,
                  heading: position.coords.heading,
                  speed: position.coords.speed,
                  timestamp: position.timestamp,
                };
                console.log('✅ Got position:', loc.latitude.toFixed(6));
                resolve(loc);
              },
              error => {
                clearTimeout(timeoutId);
                console.log('⚠️ Position error:', error.code, error.message);
                resolve(null);
              },
              geoConfig,
            );
          });

          if (location) {
            console.log('🎉 Initial position acquired on attempt', attempt);
            return location;
          }

          if (attempt < maxAttempts) {
            await new Promise(resolve =>
              setTimeout(resolve, GPS_CONFIG.RETRY.DELAY_MS),
            );
          }
        } catch (error) {
          console.error('❌ Error in attempt', attempt, ':', error);
        }
      }

      console.error(
        '❌ Failed to get initial position after',
        maxAttempts,
        'attempts',
      );
      return null;
    },
    [],
  );

  // ✅ Start live tracking
  const startLiveTracking = useCallback(async (): Promise<boolean> => {
    console.log('\n🎬 ═══════════════════════════════════════');
    console.log('🎬 STARTING LIVE TRACKING');
    console.log('🎬 ═══════════════════════════════════════\n');

    if (isTracking) {
      console.log('⚠️ Already tracking');
      return true;
    }

    // Check permissions
    if (!gps.hasPermission) {
      console.log('🔐 Requesting permission...');
      const granted = await gps.requestPermission();
      if (!granted) {
        console.error('❌ Permission denied');
        updateTrackingStats({ status: 'error' });
        return false;
      }
    }

    if (!gps.isLocationEnabled) {
      console.error('❌ Location services disabled');
      updateTrackingStats({ status: 'error' });
      return false;
    }

    try {
      // Reset state
      console.log('🔄 Resetting state...');
      startTimeRef.current = Date.now();
      updateCountRef.current = 0;
      setTrackedPoints([]);
      setTotalDistance(0);
      lastLocationRef.current = null;

      updateTrackingStats({
        pointsCount: 0,
        duration: 0,
        averageAccuracy: 0,
        startTime: Date.now(),
        status: 'searching',
      });

      // Get initial position
      console.log('🔄 Getting initial GPS position...');
      const initialLocation = await getInitialPositionWithRetry(
        GPS_CONFIG.RETRY.MAX_ATTEMPTS,
      );

      if (!initialLocation) {
        console.error('❌ Failed to get initial position');
        updateTrackingStats({ status: 'error' });
        return false;
      }

      console.log('🎯 Initial position confirmed:', {
        lat: initialLocation.latitude.toFixed(6),
        lng: initialLocation.longitude.toFixed(6),
        accuracy: initialLocation.accuracy?.toFixed(1) + 'm',
      });

      // Add initial point
      console.log('➕ Adding initial point to tracked points...');
      setTrackedPoints([initialLocation]);
      lastLocationRef.current = initialLocation;
      saveLocationToStorage(initialLocation);

      // ✅ Enable tracking BEFORE starting watch
      console.log('✅ Setting isTracking = true');
      setIsTracking(true);
      setIsFollowing(true);

      // Wait a moment for state to update
      await new Promise(resolve => setTimeout(resolve, 100));

      // ✅ Start dedicated tracking watch
      console.log('👀 Starting GPS watch...');

      if (trackingWatchIdRef.current !== null) {
        Geolocation.clearWatch(trackingWatchIdRef.current);
      }

      const watchConfig = getGeolocationConfig('watch');
      console.log('⚙️ Watch config:', watchConfig);

      const watchId = Geolocation.watchPosition(
        position => {
          const newLocation: GPSLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            heading: position.coords.heading,
            speed: position.coords.speed,
            timestamp: position.timestamp,
          };

          console.log('📡 Location Update Received:', {
            lat: newLocation.latitude.toFixed(6),
            lng: newLocation.longitude.toFixed(6),
          });

          processLocationUpdate(newLocation);
        },
        error => {
          console.log('⚠️ Watch error:', error.code, error.message);
        },
        watchConfig,
      );

      trackingWatchIdRef.current = watchId;
      console.log('✅ Tracking watch started with ID:', watchId);

      startStatsTimer();
      updateTrackingStats({ status: 'tracking' });

      console.log('\n✅ ═══════════════════════════════════════');
      console.log('✅ LIVE TRACKING STARTED SUCCESSFULLY');
      console.log('✅ ═══════════════════════════════════════\n');

      return true;
    } catch (error) {
      console.error('❌ Error starting tracking:', error);
      setIsTracking(false);
      setIsFollowing(false);
      updateTrackingStats({ status: 'error' });
      return false;
    }
  }, [
    isTracking,
    gps,
    updateTrackingStats,
    startStatsTimer,
    saveLocationToStorage,
    getInitialPositionWithRetry,
    processLocationUpdate,
  ]);

  // ✅ Stop live tracking
  const stopLiveTracking = useCallback(() => {
    console.log('\n🛑 ═══════════════════════════════════════');
    console.log('🛑 STOPPING LIVE TRACKING');
    console.log('🛑 ═══════════════════════════════════════');
    console.log('📊 Final Stats:', {
      points: trackedPoints.length,
      distance: (totalDistance / 1000).toFixed(2) + 'km',
      updates: updateCountRef.current,
    });
    console.log('═══════════════════════════════════════\n');

    if (trackingWatchIdRef.current !== null) {
      Geolocation.clearWatch(trackingWatchIdRef.current);
      trackingWatchIdRef.current = null;
      console.log('✅ Tracking watch stopped');
    }

    stopStatsTimer();
    setIsTracking(false);
    setIsFollowing(false);
    updateTrackingStats({ status: 'idle' });
  }, [
    stopStatsTimer,
    updateTrackingStats,
    trackedPoints.length,
    totalDistance,
  ]);

  const toggleFollow = useCallback(() => {
    setIsFollowing(prev => {
      console.log('🎯 Follow mode:', !prev ? 'ON' : 'OFF');
      return !prev;
    });
  }, []);

  // ✅ Cleanup
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      console.log('🧹 Cleaning up live tracking...');
      mountedRef.current = false;

      if (trackingWatchIdRef.current !== null) {
        Geolocation.clearWatch(trackingWatchIdRef.current);
      }

      stopStatsTimer();
    };
  }, [stopStatsTimer]);

  // ✅ Handle app state
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && isTracking) {
        console.log('📱 App active - tracking continues');
      } else if (nextAppState === 'background' && isTracking) {
        console.log('📱 App backgrounded - tracking continues');
      }
    });

    return () => subscription.remove();
  }, [isTracking]);

  // ✅ Log state changes
  useEffect(() => {
    console.log('📊 State Update:', {
      isTracking,
      trackedPointsCount: trackedPoints.length,
      totalDistance: totalDistance.toFixed(2) + 'm',
    });
  }, [isTracking, trackedPoints.length, totalDistance]);

  // ✅ Return current location from tracked points
  const currentLocation =
    trackedPoints.length > 0
      ? trackedPoints[trackedPoints.length - 1]
      : gps.currentLocation;

  return {
    ...gps,
    currentLocation,
    isTracking,
    isFollowing,
    trackedPoints,
    totalDistance,
    trackingStats,
    startLiveTracking,
    stopLiveTracking,
    toggleFollow,
    routeId,
    updateInterval
  };
};
