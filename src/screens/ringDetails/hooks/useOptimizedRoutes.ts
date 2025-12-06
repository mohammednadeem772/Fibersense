// hooks/useOptimizedRoutes.ts
import { useMemo } from 'react';
import { RingRoute } from '../../../interfaces';
import { MapRoute } from '../../../components/MapHeader/types/map.types';
import { sampleCoordinates } from '../utils/coordinateUtils';

export const useOptimizedRoutes = (ringData: RingRoute | null) => {
  return useMemo((): MapRoute[] => {
    if (!ringData?.coords) return [];

    // For very large datasets, use sampling
    const optimizedCoords =
      ringData.coords.length > 1000
        ? sampleCoordinates(ringData.coords, 500)
        : ringData.coords;

    console.log(
      `📊 Optimized ${ringData.coords.length} -> ${optimizedCoords.length} points`,
    );

    return [
      {
        id: ringData.id,
        coords: optimizedCoords.map(
          (coord: {
            latitude: any;
            longitude: any;
            title: any;
            description: any;
          }) => ({
            latitude: coord.latitude,
            longitude: coord.longitude,
            title: coord.title,
            description: coord.description,
          }),
        ),
        color: ringData.color || '#3B82F6',
        strokeWidth: 4, // Reduced for better performance
        isVisible: true,
      },
    ];
  }, [ringData]);
};
