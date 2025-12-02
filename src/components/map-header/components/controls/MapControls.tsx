import React from 'react';

interface MapControlsProps {
  controls: any;
  showControls: boolean;
  zoomLevel: number;
  minZoomLevel: number;
  maxZoomLevel: number;
  isFullScreen: boolean;
  liveTracking?: any;
  capturedMedia: any[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitAll: () => void;
  onFitRoutes: () => void;
  onReset: () => void;
  onGoToCurrentLocation: () => void;
  onFitMedia: () => void;
  onToggleFullScreen: () => void;
  renderCustomControls?: () => React.ReactNode;
}

export const MapControls: React.FC<MapControlsProps> = () => {
  return null;
};
