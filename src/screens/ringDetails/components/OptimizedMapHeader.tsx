// components/OptimizedMapHeader.tsx - With Legend & Ref for centering
import React, {
  memo,
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from 'react';
import { View, Text } from 'react-native';
import MapView from 'react-native-maps';
import {
  CapturedMedia,
  LiveTrackingConfig,
  MapHeader,
  MapRoute,
} from '../../../components/MapHeader';

interface OptimizedMapHeaderProps {
  initialRegion: any;
  routes: MapRoute[];
  capturedMedia: CapturedMedia[];
  liveTracking?: LiveTrackingConfig;
  onMediaPress: (media: CapturedMedia) => void;
  containerClassName?: string;
}

export interface OptimizedMapHeaderRef {
  centerOnLocation: (lat: number, lng: number) => void;
}

/**
 * Map Legend Component - Shows route colors
 */
const MapLegend: React.FC<{ isTracking: boolean }> = memo(({ isTracking }) => {
  return (
    <View className="absolute top-14 left-3 bg-white/95 rounded-lg p-2.5 shadow-lg border border-gray-200 z-10">
      {/* Planned Route */}
      <View className="flex-row items-center mb-1.5">
        <View className="w-6 h-1 bg-blue-500 rounded-full mr-2" />
        <Text className="text-xs font-medium text-gray-700">Planned Route</Text>
      </View>

      {/* Your Path - Only show when tracking */}
      {isTracking && (
        <View className="flex-row items-center">
          <View className="w-6 h-1 bg-green-500 rounded-full mr-2" />
          <Text className="text-xs font-medium text-gray-700">Your Path</Text>
        </View>
      )}
    </View>
  );
});

MapLegend.displayName = 'MapLegend';

const OptimizedMapHeader = forwardRef<
  OptimizedMapHeaderRef,
  OptimizedMapHeaderProps
>(
  (
    {
      initialRegion,
      routes,
      capturedMedia,
      liveTracking,
      onMediaPress,
      containerClassName = 'w-full rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white',
    },
    ref,
  ) => {
    console.log('Rendering OptimizedMapHeader');
    console.log('routes', routes);
    console.log('liveTracking', liveTracking);

    console.log('🎨 Rendering RingDetailMapHeader:', {
      tracking: liveTracking?.isTracking,
      routesCount: routes.length,
      trackedPointsCount: liveTracking?.trackedPoints?.length || 0,
    });

    // Ref to access MapView inside MapHeader (we'll need to modify MapHeader to expose this)
    const mapRef = useRef<MapView>(null);

    // Expose centerOnLocation method to parent
    useImperativeHandle(ref, () => ({
      centerOnLocation: (lat: number, lng: number) => {
        console.log('🎯 Centering map on:', lat, lng);
        if (mapRef.current) {
          mapRef.current.animateToRegion(
            {
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            },
            500,
          );
        }
      },
    }));

    // ✅ Auto-center when tracking starts
    useEffect(() => {
      if (
        liveTracking?.isTracking &&
        liveTracking?.currentLocation &&
        liveTracking?.trackedPoints?.length === 1 // Only on first point
      ) {
        console.log(
          '🎯 Auto-centering on current location when tracking starts',
        );
        setTimeout(() => {
          if (mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude: liveTracking.currentLocation.latitude,
                longitude: liveTracking.currentLocation.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
              },
              1000,
            );
          }
        }, 500);
      }
    }, [
      liveTracking?.isTracking,
      liveTracking?.currentLocation,
      liveTracking?.trackedPoints?.length,
    ]);

    // ✅ Override route colors to BLUE for planned routes
    const blueRoutes: MapRoute[] = routes.map(route => ({
      ...route,
      color: '#3B82F6', // Blue for planned route
      strokeWidth: 6,
    }));

    return (
      <View className="relative">
        <MapHeader
          ref={mapRef}
          initialRegion={initialRegion}
          routes={blueRoutes}
          capturedMedia={capturedMedia}
          liveTracking={liveTracking}
          containerClassName={containerClassName}
          onMediaPress={onMediaPress}
          showsUserLocation={true}
          showsMyLocationButton={true}
          controls={{
            showLiveTracking: true,
            showZoom: true,
            showFit: true,
            showReset: true,
            showCurrentLocation: true,
            showFullScreen: true,
            position: 'top-right',
          }}
          autoFitRoutes={!liveTracking?.isTracking} // ✅ Don't auto-fit when tracking
          fitOnRoutesChange={!liveTracking?.isTracking} // ✅ Don't fit on change when tracking
        />

        {/* ✅ Map Legend - Shows route colors */}
        <MapLegend isTracking={liveTracking?.isTracking || false} />
      </View>
    );
  },
);

OptimizedMapHeader.displayName = 'OptimizedMapHeader';

export default OptimizedMapHeader;
