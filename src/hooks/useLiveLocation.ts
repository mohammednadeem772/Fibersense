/* eslint-disable react-hooks/exhaustive-deps */
// hooks/useLiveLocation.ts
import { useEffect, useState, useRef } from 'react';
import Geolocation from '@react-native-community/geolocation';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { LOCATION_KEY } from '../storage/storageKeys';

type LocationType = {
  latitude: number;
  longitude: number;
};

export const useLiveLocation = () => {
  const [location, setLocation] = useState<LocationType | null>(null);
  const [isReady, setIsReady] = useState(false);
  const isGettingLocation = useRef(false);

  // ---------------------------
  // CHECK + REQUEST PERMISSION
  // ---------------------------
  const getPermission = async () => {
    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

    const result = await check(permission);

    if (result === RESULTS.GRANTED) return true;

    const req = await request(permission);
    return req === RESULTS.GRANTED;
  };

  // ---------------------------
  // GET CURRENT GPS LOCATION
  // ---------------------------
  const getCurrentLocation = async () => {
    if (isGettingLocation.current) return;
    isGettingLocation.current = true;

    const hasPermission = await getPermission();
    if (!hasPermission) {
      console.warn('Location permission denied');
      isGettingLocation.current = false;
      return;
    }

    Geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        const loc = { latitude, longitude };

        setLocation(loc);
        await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
        setIsReady(true);

        isGettingLocation.current = false;
      },
      error => {
        console.log('Location Error:', error.code, error.message);
        isGettingLocation.current = false;
      },
      {
        enableHighAccuracy: true,
        // increase timeout to help slow GPS fixes
        timeout: 30000,
        maximumAge: 1000,
      },
    );
  };

  // ---------------------------
  // LOAD SAVED STORAGE LOCATION
  // ---------------------------
  const loadStoredLocation = async () => {
    try {
      const value = await AsyncStorage.getItem(LOCATION_KEY);
      if (value) {
        setLocation(JSON.parse(value));
        setIsReady(true);
      }
    } catch (err) {
      console.log('Storage load error:', err);
    }
  };

  // ---------------------------
  // HOOK INIT
  // ---------------------------
  useEffect(() => {
    loadStoredLocation();
    getCurrentLocation();

    const interval = setInterval(getCurrentLocation, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  return { location, isReady };
};
