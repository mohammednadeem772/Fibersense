import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Region } from 'react-native-maps';
import { LOCATION_KEY } from '../storage/storageKeys';
import { useLiveLocation } from './useLiveLocation';

// Provide an initial region for maps. Prefer live GPS when available,
// otherwise fall back to stored location or a sensible default.
export const useInitialLocation = () => {
  const { location: liveLocation, isReady } = useLiveLocation();
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const setFromLive = (loc: { latitude: number; longitude: number }) => {
      if (!mounted) return;
      setInitialRegion({
        latitude: loc.latitude,
        longitude: loc.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      setLoading(false);
    };

    const fetchStoredLocation = async () => {
      try {
        const storedLocation = await AsyncStorage.getItem(LOCATION_KEY);
        if (storedLocation) {
          const parsed = JSON.parse(storedLocation);
          setInitialRegion({
            latitude: parsed.latitude ?? 0,
            longitude: parsed.longitude ?? 0,
            latitudeDelta: parsed.latitudeDelta ?? 0.01,
            longitudeDelta: parsed.longitudeDelta ?? 0.01,
          });
        } else {
          setInitialRegion({
            latitude: 0,
            longitude: 0,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        }
      } catch (error) {
        console.error('Error fetching stored location', error);
        setInitialRegion({
          latitude: 0,
          longitude: 0,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // If live location is ready, use it immediately; otherwise try storage then wait.
    if (isReady && liveLocation) {
      setFromLive(liveLocation as any);
    } else {
      fetchStoredLocation();
    }

    // When live location becomes ready, update region
    if (!isReady)
      return () => {
        mounted = false;
      };

    // If later liveLocation becomes available, update initial region
    if (isReady && liveLocation) setFromLive(liveLocation as any);

    return () => {
      mounted = false;
    };
  }, [isReady, liveLocation]);

  return { initialRegion, loading };
};
