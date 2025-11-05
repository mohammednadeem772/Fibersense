// hooks/useLiveLocation.ts
import { useEffect, useState } from 'react';
import Geolocation from '@react-native-community/geolocation';
import { Platform, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LOCATION_KEY } from '../utils/helper';

export const useLiveLocation = () => {
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isReady, setIsReady] = useState(false);

  const requestLocationPermission = async () => {
    // console.log("Platform.OS",Platform.OS)
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'App needs access to your location',
          buttonPositive: 'OK',
        },
      );
      // console.log("granted",granted,PermissionsAndroid.RESULTS.GRANTED)

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true; // iOS permission is handled automatically
  };

  const getCurrentLocation = async () => {
    const hasPermission = await requestLocationPermission();
    console.log('hasPermission', hasPermission, 'location', location);
    if (!hasPermission) return;

    Geolocation.getCurrentPosition(
      async position => {
        console.log('position', position);
        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });
        // console.log("latitude",latitude)
        await AsyncStorage.setItem(
          LOCATION_KEY,
          JSON.stringify({ latitude, longitude }),
        );
        setIsReady(true);
      },
      error => console.warn('Error getting location:', error),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  };

  const loadLocationFromStorage = async () => {
    try {
      const stored = await AsyncStorage.getItem(LOCATION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setLocation(parsed);
        setIsReady(true);
      }
    } catch (error) {
      console.warn('Error loading location from storage:', error);
    }
  };

  useEffect(() => {
    loadLocationFromStorage();
    getCurrentLocation();

    const interval = setInterval(getCurrentLocation, 10000); // refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  return { location, isReady };
};
