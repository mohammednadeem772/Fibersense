import { LatLng, MapPressEvent, Region } from 'react-native-maps';

export interface RouteCoordinate {
  id: number;
  color: string | undefined;
  coords: Array<{
    latitude: number;
    longitude: number;
    title?: string;
    description?: string;
    isStation?: boolean;
  }>;
  strokeWidth?: number;
  lineCap?: 'round' | 'butt' | 'square';
  lineJoin?: 'round' | 'bevel' | 'miter';
  isVisible?: boolean;
}

export interface MapControls {
  showZoom?: boolean;
  showFit?: boolean;
  showReset?: boolean;
  showLayers?: boolean;
  showCurrentLocation?: boolean;
  showScale?: boolean;
  showCompass?: boolean;
  showLiveTracking?: boolean;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  showFullScreen?: boolean;
}

export interface LiveTrackingProps {
  routeId: number;
  isTracking?: boolean;
  isFollowing?: boolean;
  currentLocation?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  } | null;
  trackedPoints?: Array<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  }>;
  onToggleFollow?: () => void;
  onStartTracking?: () => void;
  onStopTracking?: () => void;
  onAddManualPoint?: (coordinate: {
    latitude: number;
    longitude: number;
  }) => void;
}

export interface CapturedMedia {
  uri: string;
  type: 'photo' | 'video';
  timestamp: number;
  location: {
    latitude: number;
    longitude: number;
  };
  title?: string;
}

export interface MapHeaderProps {
  initialRegion: Region;
  routes?: RouteCoordinate[];
  liveTracking?: LiveTrackingProps;
  capturedMedia?: CapturedMedia[];
  showAllRoutes?: boolean;
  fullScreen?: boolean; // new flag
  scrollEnabled?: boolean;
  zoomEnabled?: boolean;
  pitchEnabled?: boolean;
  rotateEnabled?: boolean;
  showsUserLocation?: boolean;
  showsMyLocationButton?: boolean;
  showsCompass?: boolean;
  showsScale?: boolean;
  toolbarEnabled?: boolean;
  controls?: MapControls;
  onMapPress?: (event: MapPressEvent) => void;
  onRegionChange?: (region: Region) => void;
  onRegionChangeComplete?: (region: Region) => void;
  onMarkerPress?: (
    markerId: string,
    routeId: number,
    coordinateIndex: number,
  ) => void;
  onMediaPress?: (media: CapturedMedia) => void;
  onManualPointAdd?: (coordinate: LatLng) => void;
  mapStyle?: any[];
  containerClassName?: string;
  mapClassName?: string;
  autoFitRoutes?: boolean;
  autoFitPadding?: { top: number; right: number; bottom: number; left: number };
  fitOnRoutesChange?: boolean;
  minZoomLevel?: number;
  maxZoomLevel?: number;
  renderCustomControls?: () => React.ReactNode;
  renderMarker?: (
    marker: {
      coordinate: { latitude: number; longitude: number };
      color: string;
      title?: string;
      description?: string;
      isStation?: boolean;
      isFirst?: boolean;
      isLast?: boolean;
    },
    routeId: number,
    index: number,
  ) => React.ReactNode;
  renderMediaMarker?: (media: CapturedMedia, index: number) => React.ReactNode;
}
