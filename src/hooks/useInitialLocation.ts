import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Region } from 'react-native-maps';
import { LOCATION_KEY } from '../utils/helper';

export const useInitialLocation = () => {
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
          // Fallback location if nothing stored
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
        setLoading(false);
      }
    };

    fetchStoredLocation();
  }, []);

  return { initialRegion, loading };
};
