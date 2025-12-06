import { useRef, useCallback, useState } from 'react';

export const useVideoRecording = () => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const videoLocationsRef = useRef<
    Array<{ latitude: number; longitude: number; timestamp: number }>
  >([]);
  const locationIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startLocationTracking = useCallback(
    (getCurrentPosition: () => Promise<any>) => {
      videoLocationsRef.current = [];
      locationIntervalRef.current = setInterval(async () => {
        try {
          const position = await getCurrentPosition();
          videoLocationsRef.current.push({
            latitude: position.latitude,
            longitude: position.longitude,
            timestamp: Date.now(),
          });
        } catch (error) {
          console.error('Error tracking video location:', error);
        }
      }, 1000);
    },
    [],
  );

  const stopLocationTracking = useCallback(() => {
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
  }, []);

  const getVideoLocations = useCallback(() => {
    return [...videoLocationsRef.current];
  }, []);

  return {
    isRecording,
    setIsRecording,
    startLocationTracking,
    stopLocationTracking,
    getVideoLocations,
  };
};
