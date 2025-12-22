// config/gps.config.ts
// Centralized GPS configuration for consistent behavior

export const GPS_CONFIG = {
  // Position acquisition timeouts
  TIMEOUT: {
    INITIAL: 20000, // 20 seconds for initial position
    RETRY: 20000, // 20 seconds per retry attempt
    WATCH: 15000, // 15 seconds for watch position updates
  },

  // Maximum age of cached position
  MAXIMUM_AGE: {
    FRESH: 0, // Force fresh position
    RECENT: 5000, // 5 seconds - recent position okay
    CACHED: 60000, // 60 seconds - allow cached for checks
  },

  // Retry configuration
  RETRY: {
    MAX_ATTEMPTS: 3, // Try 3 times to get initial position
    DELAY_MS: 4000, // Wait 2 seconds between retries
  },

  // Tracking configuration
  TRACKING: {
    UPDATE_INTERVAL: 1000, // Update every 1 second
    DISTANCE_FILTER: 5, // Minimum 2 meters between points
    MIN_ACCURACY: 50, // Accept positions with <50m accuracy
    HIGH_ACCURACY: true, // Always use high accuracy mode
  },

  // Watch position configuration
  WATCH: {
    DISTANCE_FILTER: 2, // Minimum 2 meters for watch updates
    INTERVAL: 1000, // Request update every 1 second
    FASTEST_INTERVAL: 500, // But don't update faster than 0.5 seconds
  },

  // Validation thresholds
  VALIDATION: {
    MIN_POINTS_FOR_COMPLETION: 10, // Need at least 10 points to complete
    MIN_DISTANCE_BETWEEN_POINTS: 0.5, // Meters - filter out noise
    MAX_SPEED_MPS: 50, // 180 km/h - reject impossible speeds
  },

  // UI feedback
  UI: {
    STATS_UPDATE_INTERVAL: 1000, // Update stats every 1 second
    DEBOUNCE_MS: 300, // Debounce rapid UI updates
  },
};

// Helper function to get Geolocation config for different scenarios
export const getGeolocationConfig = (
  scenario: 'initial' | 'retry' | 'watch' | 'check',
) => {
  switch (scenario) {
    case 'initial':
      return {
        enableHighAccuracy: GPS_CONFIG.TRACKING.HIGH_ACCURACY,
        timeout: GPS_CONFIG.TIMEOUT.INITIAL,
        maximumAge: GPS_CONFIG.MAXIMUM_AGE.FRESH,
      };

    case 'retry':
      return {
        enableHighAccuracy: GPS_CONFIG.TRACKING.HIGH_ACCURACY,
        timeout: GPS_CONFIG.TIMEOUT.RETRY,
        maximumAge: GPS_CONFIG.MAXIMUM_AGE.RECENT,
      };

    case 'watch':
      return {
        enableHighAccuracy: GPS_CONFIG.TRACKING.HIGH_ACCURACY,
        distanceFilter: GPS_CONFIG.WATCH.DISTANCE_FILTER,
        interval: GPS_CONFIG.WATCH.INTERVAL,
        fastestInterval: GPS_CONFIG.WATCH.FASTEST_INTERVAL,
      };

    case 'check':
      return {
        enableHighAccuracy: false, // Fast check, low accuracy okay
        timeout: 5000,
        maximumAge: GPS_CONFIG.MAXIMUM_AGE.CACHED,
      };

    default:
      return {
        enableHighAccuracy: GPS_CONFIG.TRACKING.HIGH_ACCURACY,
        timeout: GPS_CONFIG.TIMEOUT.INITIAL,
        maximumAge: GPS_CONFIG.MAXIMUM_AGE.FRESH,
      };
  }
};

// Validation helpers
export const isValidGPSPoint = (
  point: { latitude: number; longitude: number; accuracy?: number },
  previousPoint?: { latitude: number; longitude: number; timestamp: number },
): boolean => {
  // Check if coordinates are in valid range
  if (Math.abs(point.latitude) > 90 || Math.abs(point.longitude) > 180) {
    console.warn('⚠️ Invalid GPS coordinates:', point);
    return false;
  }

  // Check accuracy if available
  if (point.accuracy && point.accuracy > GPS_CONFIG.TRACKING.MIN_ACCURACY) {
    console.warn('⚠️ GPS accuracy too low:', point.accuracy.toFixed(1) + 'm');
    return false;
  }

  // Check for impossible speed if we have a previous point
  if (previousPoint) {
    const distance = calculateHaversineDistance(
      point.latitude,
      point.longitude,
      previousPoint.latitude,
      previousPoint.longitude,
    );

    const timeDelta = (Date.now() - previousPoint.timestamp) / 1000; // seconds
    const speed = distance / timeDelta; // m/s

    if (speed > GPS_CONFIG.VALIDATION.MAX_SPEED_MPS) {
      console.warn('⚠️ Impossible speed detected:', speed.toFixed(1) + 'm/s');
      return false;
    }
  }

  return true;
};

// Calculate distance between two points (Haversine formula)
const calculateHaversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// Format GPS accuracy for display
export const formatGPSAccuracy = (accuracy: number | undefined): string => {
  if (!accuracy) return 'Unknown';

  if (accuracy < 10) return `Excellent (${accuracy.toFixed(0)}m)`;
  if (accuracy < 20) return `Good (${accuracy.toFixed(0)}m)`;
  if (accuracy < 50) return `Fair (${accuracy.toFixed(0)}m)`;
  return `Poor (${accuracy.toFixed(0)}m)`;
};

// Get GPS status color
export const getGPSStatusColor = (accuracy: number | undefined): string => {
  if (!accuracy) return '#9CA3AF'; // gray

  if (accuracy < 10) return '#10B981'; // green
  if (accuracy < 20) return '#3B82F6'; // blue
  if (accuracy < 50) return '#F59E0B'; // amber
  return '#EF4444'; // red
};
