// components/OptimizedMapHeader.tsx
import React, { memo } from 'react';
import {
  CapturedMedia,
  LiveTrackingConfig,
  MapHeader,
  MapRoute,
} from '../../../components/map-header';

interface OptimizedMapHeaderProps {
  initialRegion: any;
  routes: MapRoute[];
  capturedMedia: CapturedMedia[];
  liveTracking?: LiveTrackingConfig;
  onMediaPress: (media: CapturedMedia) => void;
}

const OptimizedMapHeader = memo<OptimizedMapHeaderProps>(
  ({ initialRegion, routes, capturedMedia, liveTracking, onMediaPress }) => {
    return (
      <MapHeader
        initialRegion={initialRegion}
        routes={routes}
        capturedMedia={capturedMedia}
        liveTracking={liveTracking}
        onMediaPress={onMediaPress}
        controls={{
          showLiveTracking: true,
          showZoom: true,
          showFit: true,
          showReset: true,
          showCurrentLocation: true,
          showFullScreen: true,
          position: 'top-right',
        }}
        autoFitRoutes={true}
      />
    );
  },
);

OptimizedMapHeader.displayName = 'OptimizedMapHeader';

export default OptimizedMapHeader;
