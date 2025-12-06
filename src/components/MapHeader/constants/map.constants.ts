// constants/map.constants.ts
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const MAP_DIMENSIONS = {
  defaultHeight: width * 0.9,
  fullScreenHeight: height,
};

export const ZOOM_LIMITS = {
  min: 0,
  max: 20,
};

export const ANIMATION_DURATIONS = {
  fadeIn: 500,
  mapMove: 300,
  regionChange: 500,
};

export const DEFAULT_AUTO_FIT_PADDING = {
  top: 50,
  right: 50,
  bottom: 50,
  left: 50,
};

export const DEFAULT_CONTROLS = {
  showZoom: true,
  showFit: true,
  showReset: true,
  showCurrentLocation: false,
  showLiveTracking: true,
  showFullScreen: false,
  position: 'top-right' as const,
};

export const DEFAULT_MAP_STYLE = [
  {
    elementType: 'geometry',
    stylers: [{ color: '#f8fafc' }],
  },
  {
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9ca3af' }],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'poi',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#e5e7eb' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#dbeafe' }],
  },
];

// Performance optimization: Sample coordinates for routes with many points
export const COORDINATE_SAMPLING = {
  threshold: 1000, // Sample if route has more than this many points
  targetCount: 500, // Reduce to this many points
};