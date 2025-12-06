import { useState, useCallback, useEffect, useRef } from 'react';
import {
  Alert,
  Platform,
  Linking,
  AppState,
  AppStateStatus,
  NativeModules,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';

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

// ✅ Helper to check if Android location services are actually enabled
const checkAndroidLocationEnabled = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;

  try {
    // Use the RNLocation module if available (recommended)
    const { RNLocation } = NativeModules;
    if (RNLocation && RNLocation.isLocationEnabled) {
      const enabled = await RNLocation.isLocationEnabled();
      console.log('📍 RNLocation check:', enabled);
      return enabled;
    }

    // Fallback: Use Geolocation with specific error code detection
    return new Promise<boolean>(resolve => {
      Geolocation.getCurrentPosition(
        () => {
          // Successfully got position = services enabled
          console.log('✅ Android location enabled (got position)');
          resolve(true);
        },
        err => {
          console.log('⚠️ Android location check error:', err.code, err.message);
          
          // Error code 2 = Location services disabled
          // Error code 1 = Permission denied (but services might be on)
          // Error code 3 = Timeout (services are on, just slow)
          if (err.code === 2) {
            console.log('❌ Android location disabled (error code 2)');
            resolve(false);
          } else {
            // For permission denied or timeout, services are likely enabled
            console.log('✅ Android location enabled (non-service error)');
            resolve(true);
          }
        },
        {
          enableHighAccuracy: false,
          timeout: 3000,
          maximumAge: 60000, // Accept very old position just for service check
        },
      );
    });
  } catch (err) {
    console.error('❌ Error checking Android location:', err);
    // On error, assume enabled to avoid blocking
    return true;
  }
};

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

  const [status, setStatus] = useState<GPSStatus>('checking');
  const [currentLocation, setCurrentLocation] = useState<GPSLocation | null>(
    null,
  );
  const [lastLocation, setLastLocation] = useState<GPSLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocationEnabled, setIsLocationEnabled] = useState<boolean>(true); // ✅ Default to true

  const watchIdRef = useRef<number | null>(null);
  const appStateRef = useRef(AppState.currentState);
  const lastPermissionCheckRef = useRef<number>(0);
  const PERMISSION_CHECK_INTERVAL = 5000;

  // ✅ Proper location services check
  const checkLocationServices = useCallback(async (): Promise<boolean> => {
    try {
      console.log('🔍 Checking location services...');
      
      if (Platform.OS === 'android') {
        const enabled = await checkAndroidLocationEnabled();
        setIsLocationEnabled(enabled);
        
        if (!enabled) {
          console.log('❌ Android location services disabled');
          setStatus('disabled');
        }
        
        return enabled;
      } else {
        // iOS: Location services check is implicit in permission check
        // If we can get permission, services are enabled
        console.log('✅ iOS - services check via permission');
        setIsLocationEnabled(true);
        return true;
      }
    } catch (err) {
      console.error('❌ Error checking location services:', err);
      // On error, assume enabled
      setIsLocationEnabled(true);
      return true;
    }
  }, []);

  // ✅ Check permission without checking services (to avoid circular logic)
  const checkPermission = useCallback(
    async (force = false): Promise<boolean> => {
      const now = Date.now();

      if (
        !force &&
        now - lastPermissionCheckRef.current < PERMISSION_CHECK_INTERVAL
      ) {
        console.log('⏭️ Skipping permission check (too soon)');
        return status === 'granted';
      }

      lastPermissionCheckRef.current = now;
      setIsLoading(true);
      setError(null);

      try {
        console.log('🔑 Checking GPS permission...');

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
                setCurrentLocation(location);
                setLastLocation(location);
                setStatus('granted');
                setIsLocationEnabled(true); // iOS: if permission granted, services are on
                setIsLoading(false);
                resolve(true);
              },
              err => {
                console.log('⚠️ iOS permission error:', err.code, err.message);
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
                  // Timeout - permission granted but slow GPS
                  console.log('⏱️ iOS timeout (permission likely granted)');
                  setStatus('granted');
                  setIsLocationEnabled(true);
                  setError('Location timeout (slow GPS)');
                  setIsLoading(false);
                  resolve(true);
                } else {
                  setStatus('error');
                  setError(err.message || 'Unknown location error');
                  setIsLoading(false);
                  resolve(false);
                }
              },
              { 
                enableHighAccuracy: false, 
                timeout: 5000, 
                maximumAge: 60000 // Very lenient for permission check
              },
            );
          });
        } else {
          // Android: Check permission via PermissionsAndroid
          const { PermissionsAndroid } = require('react-native');
          console.log('🤖 Checking Android permission...');
          
          const hasPermission = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          );

          if (hasPermission) {
            console.log('✅ Android permission granted');
            setStatus('granted');
            setIsLoading(false);

            // After confirming permission, check if services are enabled
            // Do this AFTER setting status to avoid confusion
            const servicesEnabled = await checkAndroidLocationEnabled();
            setIsLocationEnabled(servicesEnabled);
            
            if (!servicesEnabled) {
              console.log('⚠️ Permission granted but services disabled');
              setStatus('disabled');
            }

            // Try to get current position (non-blocking)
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
                setCurrentLocation(location);
                setLastLocation(location);
              },
              err => {
                console.log('⚠️ Android position error after permission check:', err.code);
                // Don't change status here - we already confirmed permission
              },
              { 
                enableHighAccuracy: false, 
                timeout: 5000,
                maximumAge: 10000
              },
            );

            return hasPermission;
          } else {
            console.log('❌ Android permission not granted');
            setStatus('denied');
            setIsLoading(false);
            return false;
          }
        }
      } catch (err: any) {
        console.error('❌ Permission check error:', err);
        setStatus('error');
        setError(err?.message || 'Unknown error');
        setIsLoading(false);
        return false;
      }
    },
    [status],
  );

  // ✅ Request permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    console.log('🔓 Requesting GPS permission...');
    setIsLoading(true);
    setError(null);

    try {
      if (Platform.OS === 'ios') {
        return new Promise(resolve => {
          Geolocation.requestAuthorization(
            () => {
              console.log('✅ iOS authorization granted');
              
              // Check if services are enabled by trying to get position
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
                  setCurrentLocation(location);
                  setLastLocation(location);
                  setStatus('granted');
                  setIsLocationEnabled(true);
                  setIsLoading(false);
                  resolve(true);
                },
                err => {
                  console.log('⚠️ iOS position error after auth:', err.code);
                  if (err.code === 2) {
                    // Services disabled
                    setStatus('disabled');
                    setIsLocationEnabled(false);
                    setError('Location services are disabled.');
                    setIsLoading(false);
                    
                    Alert.alert(
                      'Location Services Disabled',
                      'Please enable location services on your device.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: openLocationSettings },
                      ],
                    );
                    resolve(false);
                  } else {
                    // Permission granted, other error (timeout, etc.)
                    setStatus('granted');
                    setIsLocationEnabled(true);
                    setIsLoading(false);
                    resolve(true);
                  }
                },
                { 
                  enableHighAccuracy: false, 
                  timeout: 8000,
                  maximumAge: 10000
                },
              );
            },
            err => {
              console.log('❌ iOS authorization denied:', err);
              setStatus('denied');
              setIsLoading(false);

              Alert.alert(
                'Permission Required',
                'Location permission is required. Would you like to open Settings?',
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
        console.log('🤖 Requesting Android permission...');

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location for tracking and navigation.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('✅ Android permission granted');
          setStatus('granted');
          setIsLoading(false);
          
          // Now check if location services are enabled
          const servicesEnabled = await checkAndroidLocationEnabled();
          setIsLocationEnabled(servicesEnabled);
          
          if (!servicesEnabled) {
            console.log('⚠️ Permission granted but location services disabled');
            setStatus('disabled');
            
            Alert.alert(
              'Location Services Disabled',
              'Location permission granted, but location services are disabled on your device. Please enable them.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: openLocationSettings },
              ],
            );
            return false;
          }
          
          return true;
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          console.log('❌ Android permission permanently denied');
          setStatus('denied');
          setIsLoading(false);

          Alert.alert(
            'Permission Denied',
            'Location permission was permanently denied. Please enable it in app settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: openSettings },
            ],
          );
          return false;
        } else {
          console.log('❌ Android permission denied');
          setStatus('denied');
          setIsLoading(false);
          return false;
        }
      }
    } catch (err: any) {
      console.error('❌ Permission request error:', err);
      setStatus('error');
      setError(err?.message || 'Unknown error');
      setIsLoading(false);
      return false;
    }
  }, [openSettings, openLocationSettings]);

  // ✅ Get current location
  const getCurrentLocation =
    useCallback(async (): Promise<GPSLocation | null> => {
      console.log('📍 Getting current location...');
      setIsLoading(true);
      setError(null);

      return new Promise(resolve => {
        Geolocation.getCurrentPosition(
          position => {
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

            setCurrentLocation(location);
            setLastLocation(location);
            setIsLoading(false);
            resolve(location);
          },
          err => {
            console.log('⚠️ Get location error:', err.code, err.message);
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
                console.log('⏱️ Location timeout - using last known location');
                if (lastLocation) {
                  resolve(lastLocation);
                  return;
                }
                break;
            }

            resolve(null);
          },
          {
            enableHighAccuracy: highAccuracy,
            timeout,
            maximumAge,
          },
        );
      });
    }, [
      highAccuracy,
      timeout,
      maximumAge,
      lastLocation,
    ]);

  // ✅ Watch position
  const startWatching = useCallback(() => {
    console.log('👀 Starting position watching...');
    
    if (watchIdRef.current) {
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
        setCurrentLocation(newLocation);
        setLastLocation(newLocation);
      },
      err => {
        console.log('⚠️ GPS watch error:', err.code, err.message);
        
        if (err.code === 2) {
          setStatus('disabled');
          setIsLocationEnabled(false);
        } else if (err.code === 3) {
          // Timeout in watch - don't treat as fatal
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
    console.log('✅ Position watching started');
  }, [highAccuracy, distanceFilter, enableBackgroundUpdates]);

  const stopWatching = useCallback(() => {
    console.log('🛑 Stopping position watching...');
    if (watchIdRef.current) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // ✅ Open app settings
  const openSettings = useCallback(async (): Promise<void> => {
    console.log('⚙️ Opening app settings...');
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

  // ✅ Open location settings - FIXED for Android
  const openLocationSettings = useCallback(async (): Promise<void> => {
    console.log('📍 Opening location settings...');

    try {
      if (Platform.OS === 'ios') {
        try {
          await Linking.openURL('App-Prefs:Privacy&path=LOCATION');
        } catch {
          await Linking.openURL('app-settings:');
        }
      } else {
        // Android: Use sendIntent
        try {
          await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
          console.log('✅ Opened Android location settings');
        } catch (intentError) {
          console.log('⚠️ sendIntent failed, trying openURL');
          try {
            await Linking.openURL('android.settings.LOCATION_SOURCE_SETTINGS');
          } catch (urlError) {
            console.log('⚠️ Both methods failed, opening general settings');
            await Linking.openSettings();
          }
        }
      }
    } catch (error) {
      console.error('❌ Failed to open location settings:', error);
      await Linking.openSettings();
    }
  }, []);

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
        console.log('📱 App became active, re-checking GPS...');
        checkPermission(true);
        if (Platform.OS === 'android') {
          checkLocationServices();
        }
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => {
      subscription.remove();
    };
  }, [checkPermission, checkLocationServices]);

  // Periodic status check
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (status === 'granted' || status === 'disabled') {
      interval = setInterval(() => {
        if (AppState.currentState === 'active' && Platform.OS === 'android') {
          // Re-check if location services got enabled/disabled
          checkLocationServices();
        }
      }, 30000); // Check every 30 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, checkLocationServices]);

  // Initial mount
  useEffect(() => {
    const initializeGPS = async () => {
      console.log('🚀 Initializing GPS hook...');
      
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