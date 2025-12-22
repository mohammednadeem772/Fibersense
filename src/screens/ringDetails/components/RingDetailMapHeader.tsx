// components/RingDetailMapHeader.tsx - Extends MapHeader with custom route rendering
import React, { memo } from 'react';
import MapHeader from '../../../components/MapHeader/MapHeader';
import {
  CapturedMedia,
  LiveTrackingConfig,
  MapRoute,
} from '../../../components/MapHeader/types/map.types';

interface RingDetailMapHeaderProps {
  initialRegion: any;
  routes: MapRoute[];
  capturedMedia: CapturedMedia[];
  liveTracking?: LiveTrackingConfig;
  onMediaPress: (media: CapturedMedia) => void;
  fullScreen?: boolean;
  containerClassName?: string;
}

/**
 * Custom map header for Ring Detail Screen
 * - Renders planned route in BLUE
 * - Renders tracked path in GREEN (handled by LiveTrackingLayer)
 * - Simply overrides the route colors, reuses all MapHeader logic
 */
export const RingDetailMapHeader: React.FC<RingDetailMapHeaderProps> = memo(
  ({
    initialRegion,
    routes,
    capturedMedia,
    liveTracking,
    onMediaPress,
    fullScreen = false,
    containerClassName = 'w-full rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white',
  }) => {
    console.log('🎨 Rendering RingDetailMapHeader:', {
      tracking: liveTracking?.isTracking,
      routesCount: routes.length,
      trackedPointsCount: liveTracking?.trackedPoints?.length || 0,
    });

    // ✅ Override route colors to BLUE for planned routes
    const blueRoutes: MapRoute[] = routes.map(route => ({
      ...route,
      color: '#3B82F6', // Blue for planned route
      strokeWidth: 6,
    }));

    return (
      <MapHeader
        initialRegion={initialRegion}
        routes={blueRoutes} // ✅ Blue routes (planned)
        capturedMedia={capturedMedia}
        liveTracking={liveTracking} // ✅ Green tracking (handled by LiveTrackingLayer)
        onMediaPress={onMediaPress}
        fullScreen={fullScreen}
        containerClassName={containerClassName}
        showsUserLocation={true}
        showsMyLocationButton={false}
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
        fitOnRoutesChange={true}
      />
    );
  },
);

RingDetailMapHeader.displayName = 'RingDetailMapHeader';

export default RingDetailMapHeader;
