// types/map.types.ts
import { LatLng, Region } from 'react-native-maps';

export interface CapturedMedia {
  id: number;
  type: 'photo' | 'video';
  uri: string;
  location: LatLng;
  timestamp: number;
  title?: string;
  description?: string;
}

export interface RouteCoordinate extends LatLng {
  title?: string;
  description?: string;
  isStation?: boolean;
}

export interface MapRoute {
  id: number;
  coords: RouteCoordinate[];
  color: string;
  strokeWidth?: number;
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
  isVisible?: boolean;
}

export interface LiveTrackingConfig {
  isTracking: boolean;
  isFollowing: boolean;
  currentLocation?: LatLng & { accuracy?: number };
  trackedPoints?: LatLng[];
  onStartTracking: () => void;
  onStopTracking: () => void;
  onToggleFollow: () => void;
  onAddManualPoint?: (coordinate: LatLng) => void;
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
  showFullScreen?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface MarkerRenderProps {
  coordinate: RouteCoordinate;
  color: string;
  title?: string;
  description?: string;
  isStation?: boolean;
  isFirst: boolean;
  isLast: boolean;
}

export interface MapHeaderProps {
  initialRegion: Region;
  routes?: MapRoute[];
  fullScreen?: boolean;
  liveTracking?: LiveTrackingConfig;
  capturedMedia?: CapturedMedia[];
  showAllRoutes?: boolean;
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
  onMapPress?: (event: any) => void;
  onRegionChange?: (region: Region) => void;
  onRegionChangeComplete?: (region: Region) => void;
  onMarkerPress?: (markerId: string, routeId: number, index: number) => void;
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
    props: MarkerRenderProps,
    routeId: number,
    index: number,
  ) => React.ReactNode;
  renderMediaMarker?: (media: CapturedMedia, index: number) => React.ReactNode;
}
