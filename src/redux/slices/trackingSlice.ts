import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Coordinate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
}

interface TrackedPoint extends Coordinate {
  timestamp: number;
  routeId: number;
  accuracy?: number;
  manual?: boolean;
}

interface TrackingState {
  isTracking: boolean;
  currentRouteId: number | null;
  currentLocation: Coordinate | null;
  trackedPoints: {
    [routeId: number]: TrackedPoint[];
  };
  totalDistance: number;
  startTime: number | null;
}

const initialState: TrackingState = {
  isTracking: false,
  currentRouteId: null,
  currentLocation: null,
  trackedPoints: {},
  totalDistance: 0,
  startTime: null,
};

// Helper function to calculate distance between two coordinates (Haversine formula)
const calculateDistance = (coord1: Coordinate, coord2: Coordinate): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

const trackingSlice = createSlice({
  name: 'tracking',
  initialState,
  reducers: {
    startTracking: (state, action: PayloadAction<{ routeId: number }>) => {
      state.isTracking = true;
      state.currentRouteId = Number(action.payload.routeId); // Convert to number if needed, e.g., action.payload.routeId;
      state.trackedPoints[action.payload.routeId] = [];
      state.totalDistance = 0;
      state.startTime = Date.now();
    },

    stopTracking: state => {
      state.isTracking = false;
      state.currentRouteId = null;
      state.currentLocation = null;
      state.startTime = null;
    },

    updateCurrentLocation: (state, action: PayloadAction<Coordinate>) => {
      state.currentLocation = action.payload;
    },

    addTrackedPoint: (
      state,
      action: PayloadAction<{
        routeId: number;
        coordinate: Coordinate;
        timestamp: number;
        accuracy?: number;
        manual?: boolean;
      }>,
    ) => {
      const { routeId, coordinate, timestamp, accuracy, manual } =
        action.payload;

      if (!state.trackedPoints[routeId]) {
        state.trackedPoints[routeId] = [];
      }

      const newPoint: TrackedPoint = {
        ...coordinate,
        timestamp,
        routeId,
        accuracy,
        manual,
      };

      // Calculate distance if there are previous points
      const points = state.trackedPoints[routeId];
      if (points.length > 0) {
        const lastPoint = points[points.length - 1];
        const distance = calculateDistance(lastPoint, coordinate);
        state.totalDistance += distance;
      }

      state.trackedPoints[routeId].push(newPoint);
      state.currentLocation = coordinate;
    },

    clearTrackedPoints: (state, action: PayloadAction<number>) => {
      state.trackedPoints[action.payload] = [];
      state.totalDistance = 0;
    },

    setTotalDistance: (state, action: PayloadAction<number>) => {
      state.totalDistance = action.payload;
    },

    exportTrackedData: (state, action: PayloadAction<any>) => {
      const routeId = action.payload;
      const points = state.trackedPoints[routeId] || [];

      // This would typically export to file or send to server
      console.log('Exporting tracked data:', {
        routeId,
        totalPoints: points.length,
        totalDistance: state.totalDistance,
        points: points,
      });

      return points;
    },
  },
});

export const {
  startTracking,
  stopTracking,
  updateCurrentLocation,
  addTrackedPoint,
  clearTrackedPoints,
  setTotalDistance,
  exportTrackedData,
} = trackingSlice.actions;

export default trackingSlice.reducer;
