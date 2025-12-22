// hooks/useGPS.ts - Simplified and fixed
import { useState, useCallback, useEffect, useRef } from 'react';
import { Platform, Linking, AppState, AppStateStatus } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { useAlert } from '../../AlertProvider';

export type GPSStatus =
  | 'checking'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'error'
  | 'disabled';

export interface GPSLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: number;
}

export interface UseGPSOptions {
  autoCheck?: boolean;
  requestOnMount?: boolean;
  highAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  enableBackgroundUpdates?: boolean;
  watchPosition?: boolean;
  distanceFilter?: number;
}

export interface UseGPSReturn {
  status: GPSStatus;
  hasPermission: boolean;
  isLocationEnabled: boolean;
  isLoading: boolean;
  currentLocation: GPSLocation | null;
  lastLocation: GPSLocation | null;
  error: string | null;
  requestPermission: () => Promise<boolean>;
  checkPermission: (force?: boolean) => Promise<boolean>;
  checkLocationServices: () => Promise<boolean>;
  getCurrentLocation: () => Promise<GPSLocation | null>;
  openSettings: () => Promise<void>;
  openLocationSettings: () => Promise<void>;
  resetStatus: () => void;
  startWatching: () => void;
  stopWatching: () => void;
}

export const useGPS = (options: UseGPSOptions = {}): UseGPSReturn => {
  const {
    autoCheck = true,
    requestOnMount = false,
    highAccuracy = false,
    timeout = 15000,
    maximumAge = 5000,
    enableBackgroundUpdates = false,
    watchPosition = true,
    distanceFilter = 10,
  } = options;

  const { showAlert } = useAlert();

  const [status, setStatus] = useState<GPSStatus>('checking');
  const [currentLocation, setCurrentLocation] = useState<GPSLocation | null>(
    null,
  );
  const [lastLocation, setLastLocation] = useState<GPSLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocationEnabled, setIsLocationEnabled] = useState<boolean>(true);

  const watchIdRef = useRef<number | null>(null);
  const appStateRef = useRef(AppState.currentState);
  const lastPermissionCheckRef = useRef<number>(0);
  const mountedRef = useRef(true);
  const PERMISSION_CHECK_INTERVAL = 5000;

  // ✅ Check location services (Android only)
  const checkLocationServices = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      setIsLocationEnabled(true);
      return true;
    }

    try {
      console.log('🔍 Checking Android location services...');

      return new Promise<boolean>(resolve => {
        Geolocation.getCurrentPosition(
          () => {
            console.log('✅ Location services enabled');
            setIsLocationEnabled(true);
            resolve(true);
          },
          err => {
            // Error code 2 = Location services disabled
            if (err.code === 2) {
              console.log('❌ Location services disabled');
              setIsLocationEnabled(false);
              setStatus('disabled');
              resolve(false);
            } else {
              // Other errors (permission, timeout) = services are enabled
              console.log(
                '✅ Location services enabled (error:',
                err.code,
                ')',
              );
              setIsLocationEnabled(true);
              resolve(true);
            }
          },
          {
            enableHighAccuracy: false,
            timeout: 3000,
            maximumAge: 60000,
          },
        );
      });
    } catch (err) {
      console.error('❌ Error checking location services:', err);
      setIsLocationEnabled(true);
      return true;
    }
  }, []);

  // ✅ Check permission
  const checkPermission = useCallback(
    async (force = false): Promise<boolean> => {
      const now = Date.now();

      if (
        !force &&
        now - lastPermissionCheckRef.current < PERMISSION_CHECK_INTERVAL
      ) {
        return status === 'granted';
      }

      lastPermissionCheckRef.current = now;
      setIsLoading(true);
      setError(null);

      try {
        console.log('🔐 Checking GPS permission...');

        if (Platform.OS === 'ios') {
          return new Promise(resolve => {
            Geolocation.getCurrentPosition(
              position => {
                console.log('✅ iOS permission granted');
                const location: GPSLocation = {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  accuracy: position.coords.accuracy,
                  altitude: position.coords.altitude,
                  heading: position.coords.heading,
                  speed: position.coords.speed,
                  timestamp: position.timestamp,
                };

                if (mountedRef.current) {
                  setCurrentLocation(location);
                  setLastLocation(location);
                  setStatus('granted');
                  setIsLocationEnabled(true);
                  setIsLoading(false);
                }
                resolve(true);
              },
              err => {
                console.log('⚠️ iOS error:', err.code);

                if (!mountedRef.current) {
                  resolve(false);
                  return;
                }

                if (err.code === 1) {
                  setStatus('denied');
                  setError('Location permission denied.');
                  setIsLoading(false);
                  resolve(false);
                } else if (err.code === 2) {
                  setStatus('disabled');
                  setIsLocationEnabled(false);
                  setError('Location services are disabled.');
                  setIsLoading(false);
                  resolve(false);
                } else if (err.code === 3) {
                  // Timeout = permission likely granted
                  setStatus('granted');
                  setIsLocationEnabled(true);
                  setError('Location timeout');
                  setIsLoading(false);
                  resolve(true);
                } else {
                  setStatus('error');
                  setError(err.message || 'Unknown error');
                  setIsLoading(false);
                  resolve(false);
                }
              },
              {
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 60000,
              },
            );
          });
        } else {
          // Android
          const { PermissionsAndroid } = require('react-native');

          const hasPermission = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          );

          if (hasPermission) {
            console.log('✅ Android permission granted');

            if (mountedRef.current) {
              setStatus('granted');
              setIsLoading(false);
            }

            // Check if services are enabled
            await checkLocationServices();

            return hasPermission;
          } else {
            console.log('❌ Android permission not granted');

            if (mountedRef.current) {
              setStatus('denied');
              setIsLoading(false);
            }
            return false;
          }
        }
      } catch (err: any) {
        console.error('❌ Permission check error:', err);

        if (mountedRef.current) {
          setStatus('error');
          setError(err?.message || 'Unknown error');
          setIsLoading(false);
        }
        return false;
      }
    },
    [status, checkLocationServices],
  );

  // ✅ Open app settings
  const openSettings = useCallback(async (): Promise<void> => {
    try {
      if (Platform.OS === 'ios') {
        await Linking.openURL('app-settings:');
      } else {
        await Linking.openSettings();
      }
    } catch (err) {
      console.error('❌ Failed to open settings:', err);
    }
  }, []);

  // ✅ Open location settings
  const openLocationSettings = useCallback(async (): Promise<void> => {
    try {
      if (Platform.OS === 'ios') {
        try {
          await Linking.openURL('App-Prefs:Privacy&path=LOCATION');
        } catch {
          await Linking.openURL('app-settings:');
        }
      } else {
        try {
          await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
        } catch {
          await Linking.openSettings();
        }
      }
    } catch (error) {
      console.error('❌ Failed to open location settings:', error);
      await Linking.openSettings();
    }
  }, []);

  // ✅ Request permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    console.log('📝 Requesting GPS permission...');
    setIsLoading(true);
    setError(null);

    try {
      if (Platform.OS === 'ios') {
        return new Promise(resolve => {
          Geolocation.requestAuthorization(
            () => {
              console.log('✅ iOS authorization granted');

              Geolocation.getCurrentPosition(
                position => {
                  const location: GPSLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    altitude: position.coords.altitude,
                    heading: position.coords.heading,
                    speed: position.coords.speed,
                    timestamp: position.timestamp,
                  };

                  if (mountedRef.current) {
                    setCurrentLocation(location);
                    setLastLocation(location);
                    setStatus('granted');
                    setIsLocationEnabled(true);
                    setIsLoading(false);
                  }
                  resolve(true);
                },
                err => {
                  if (!mountedRef.current) {
                    resolve(false);
                    return;
                  }

                  if (err.code === 2) {
                    setStatus('disabled');
                    setIsLocationEnabled(false);
                    setIsLoading(false);

                    showAlert(
                      'Location Services Disabled',
                      'Please enable location services.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Open Settings',
                          onPress: openLocationSettings,
                        },
                      ],
                    );
                    resolve(false);
                  } else {
                    setStatus('granted');
                    setIsLocationEnabled(true);
                    setIsLoading(false);
                    resolve(true);
                  }
                },
                {
                  enableHighAccuracy: false,
                  timeout: 8000,
                  maximumAge: 10000,
                },
              );
            },
            err => {
              console.log('❌ iOS authorization denied');

              if (mountedRef.current) {
                setStatus('denied');
                setIsLoading(false);
              }

              showAlert(
                'Permission Required',
                'Location permission is required.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Open Settings', onPress: openSettings },
                ],
              );
              resolve(false);
            },
          );
        });
      } else {
        // Android
        const { PermissionsAndroid } = require('react-native');

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location for tracking.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('✅ Android permission granted');

          if (mountedRef.current) {
            setStatus('granted');
            setIsLoading(false);
          }

          // Check if services are enabled
          const servicesEnabled = await checkLocationServices();

          if (!servicesEnabled && mountedRef.current) {
            setStatus('disabled');

            showAlert(
              'Location Services Disabled',
              'Please enable location services.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: openLocationSettings },
              ],
            );
            return false;
          }

          return true;
        } else {
          console.log('❌ Android permission denied');

          if (mountedRef.current) {
            setStatus('denied');
            setIsLoading(false);
          }

          if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
            showAlert(
              'Permission Denied',
              'Please enable location permission in app settings.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: openSettings },
              ],
            );
          }

          return false;
        }
      }
    } catch (err: any) {
      console.error('❌ Permission request error:', err);

      if (mountedRef.current) {
        setStatus('error');
        setError(err?.message || 'Unknown error');
        setIsLoading(false);
      }
      return false;
    }
  }, [checkLocationServices, openSettings, openLocationSettings]);

  // ✅ Get current location with better timeout handling
  const getCurrentLocation =
    useCallback(async (): Promise<GPSLocation | null> => {
      console.log('📍 Getting current location...');
      setIsLoading(true);
      setError(null);

      return new Promise(resolve => {
        const timeoutId = setTimeout(() => {
          console.log('⏱️ Manual timeout after 30s');
          if (mountedRef.current) {
            setIsLoading(false);
            if (lastLocation) {
              console.log('📍 Using last known location');
              resolve(lastLocation);
            } else {
              resolve(null);
            }
          }
        }, 30000); // 30 second hard timeout

        Geolocation.getCurrentPosition(
          position => {
            clearTimeout(timeoutId);
            console.log('✅ Got current location');
            const location: GPSLocation = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              heading: position.coords.heading,
              speed: position.coords.speed,
              timestamp: position.timestamp,
            };

            if (mountedRef.current) {
              setCurrentLocation(location);
              setLastLocation(location);
              setIsLoading(false);
            }
            resolve(location);
          },
          err => {
            clearTimeout(timeoutId);
            console.log('⚠️ Get location error:', err.code);

            if (mountedRef.current) {
              setError(err.message);
              setIsLoading(false);

              switch (err.code) {
                case 1:
                  setStatus('denied');
                  break;
                case 2:
                  setStatus('disabled');
                  setIsLocationEnabled(false);
                  break;
                case 3:
                  console.log('⏱️ Timeout - using last location');
                  if (lastLocation) {
                    resolve(lastLocation);
                    return;
                  }
                  break;
              }
            }

            resolve(null);
          },
          {
            enableHighAccuracy: highAccuracy,
            timeout: 25000, // Increased from 15s to 25s
            maximumAge,
          },
        );
      });
    }, [highAccuracy, timeout, maximumAge, lastLocation]);

  // ✅ Start watching position
  const startWatching = useCallback(() => {
    console.log('👀 Starting GPS watch...');

    if (watchIdRef.current !== null) {
      console.log('⚠️ Already watching, clearing old watch');
      Geolocation.clearWatch(watchIdRef.current);
    }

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

        if (mountedRef.current) {
          setCurrentLocation(newLocation);
          setLastLocation(newLocation);
        }
      },
      err => {
        console.log('⚠️ GPS watch error:', err.code);

        if (!mountedRef.current) return;

        if (err.code === 2) {
          setStatus('disabled');
          setIsLocationEnabled(false);
        } else if (err.code === 3) {
          console.log('⏱️ Watch timeout - continuing...');
        }
      },
      {
        enableHighAccuracy: highAccuracy,
        distanceFilter,
        interval: 1000,
        fastestInterval: 500,
        useSignificantChanges: enableBackgroundUpdates,
      },
    );

    watchIdRef.current = watchId;
    console.log('✅ GPS watch started with ID:', watchId);
  }, [highAccuracy, distanceFilter, enableBackgroundUpdates]);

  // ✅ Stop watching
  const stopWatching = useCallback(() => {
    console.log('🛑 Stopping GPS watch...');
    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      console.log('✅ GPS watch stopped');
    }
  }, []);

  // ✅ Reset status
  const resetStatus = useCallback((): void => {
    console.log('🔄 Resetting GPS status...');
    setStatus('checking');
    setCurrentLocation(null);
    setLastLocation(null);
    setError(null);
    setIsLoading(false);
    setIsLocationEnabled(true);
    stopWatching();
  }, [stopWatching]);

  // Handle app state changes
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log('📱 App active - checking GPS');
        checkPermission(true);
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [checkPermission]);

  // Initial setup
  useEffect(() => {
    mountedRef.current = true;

    const initializeGPS = async () => {
      if (autoCheck) {
        await checkPermission(true);
      }

      if (requestOnMount && status !== 'granted') {
        await requestPermission();
      }

      if (watchPosition && status === 'granted' && isLocationEnabled) {
        startWatching();
      }
    };

    initializeGPS();

    return () => {
      mountedRef.current = false;
      stopWatching();
    };
  }, []);

  const hasPermission = status === 'granted';

  return {
    status,
    hasPermission,
    isLocationEnabled,
    isLoading,
    currentLocation,
    lastLocation,
    error,
    requestPermission,
    checkPermission: () => checkPermission(true),
    checkLocationServices,
    getCurrentLocation,
    openSettings,
    openLocationSettings,
    resetStatus,
    startWatching,
    stopWatching,
  };
};
