// hooks/useLiveTracking.ts
// 🎯 This is now a simple wrapper around useLiveTrackingGPS
// All GPS logic is handled by the GPS infrastructure

import { useLiveTrackingGPS } from '../components/GPSLChecker/hooks/useLiveTrackingGPS';

interface UseLiveTrackingProps {
  routeId: number | null;
  autoStart?: boolean;
  updateInterval?: number;
  enableHighAccuracy?: boolean;
  distanceFilter?: number;
}

export const useLiveTracking = ({
  routeId,
  autoStart = false,
  updateInterval = 1000,
  // enableHighAccuracy = true, // Not used anymore, handled by GPS hook
  distanceFilter = 2,
}: UseLiveTrackingProps) => {
  // ✅ Delegate everything to the GPS-aware tracking hook
  return useLiveTrackingGPS({
    routeId,
    autoStart,
    updateInterval,
    distanceFilter,
  });
};

// Re-export types for convenience
export type { GPSLocation as Coordinate } from '../components/GPSLChecker/hooks/useGPS';
