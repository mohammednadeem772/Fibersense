// components/MapHeader.tsx
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Animated } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { CapturedMedia, MapHeaderProps } from './types/map.types';
import {
  ANIMATION_DURATIONS,
  DEFAULT_AUTO_FIT_PADDING,
  DEFAULT_CONTROLS,
  DEFAULT_MAP_STYLE,
  MAP_DIMENSIONS,
  ZOOM_LIMITS,
} from './constants/map.constants';
import {
  useMapAutoFit,
  useMapAutoFollow,
  useMapControls,
  useMapInteractions,
} from './hooks/useMapControls';
import { getStatusMessage } from './utils/map.utils';
import { MapRoutes } from './components/map/MapRoutes';
import { LiveTrackingLayer } from './components/map/LiveTrackingLayer';
import { MediaLayer } from './components/map/MediaLayer';
import { LiveTrackingStatus } from './components/overlays/LiveTrackingStatus';
import { MediaStatus } from './components/overlays/MediaStatus';
import { MapStatusBar } from './components/overlays/MapStatusBar';
import { MapControls } from './components/controls/MapControls';
import { ControlsToggle } from './components/controls/ControlsToggle';
import { ZoomLevelIndicator } from './components/overlays/ZoomLevelIndicator';
import { ShowAllRoutesButton } from './components/overlays/ShowAllRoutesButton';
import { DoubleTapHint } from './components/overlays/DoubleTapHint';

/**
 * MapHeader - A modern, reusable map component with advanced features
 *
 * Features:
 * - Route visualization with customizable markers
 * - Live tracking with GPS accuracy
 * - Media capture and display
 * - Full-screen mode
 * - Auto-fit functionality
 * - Comprehensive controls
 */
export const MapHeader: React.FC<MapHeaderProps> = ({
  initialRegion,
  routes = [],
  fullScreen = false,
  liveTracking,
  capturedMedia = [],
  showAllRoutes = false,
  scrollEnabled = true,
  zoomEnabled = true,
  pitchEnabled = true,
  rotateEnabled = true,
  showsUserLocation = false,
  showsMyLocationButton = false,
  showsCompass = true,
  showsScale = true,
  toolbarEnabled = true,
  controls = DEFAULT_CONTROLS,
  onMapPress,
  onRegionChange,
  onRegionChangeComplete,
  onMarkerPress,
  onMediaPress,
  onManualPointAdd,
  mapStyle = DEFAULT_MAP_STYLE,
  containerClassName = 'w-full rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white',
  mapClassName = '',
  autoFitRoutes = true,
  autoFitPadding = DEFAULT_AUTO_FIT_PADDING,
  fitOnRoutesChange = true,
  minZoomLevel = ZOOM_LIMITS.min,
  maxZoomLevel = ZOOM_LIMITS.max,
  renderCustomControls,
  renderMarker,
  renderMediaMarker,
}) => {
  // Refs and state
  const mapRef = useRef<MapView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [isMapReady, setIsMapReady] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(fullScreen);

  // Merge default controls with provided controls
  const mergedControls = { ...DEFAULT_CONTROLS, ...controls };

  // Custom hooks
  const {
    zoomLevel,
    showControls,
    fitToRoutes,
    // fitToLiveTrack,
    fitToCapturedMedia,
    fitToAll,
    zoomIn,
    zoomOut,
    resetView,
    goToCurrentLocation,
    toggleControls,
    handleRegionChange: handleZoomChange,
  } = useMapControls({
    mapRef,
    initialRegion,
    routes,
    liveTracking,
    capturedMedia,
    autoFitPadding,
    minZoomLevel,
    maxZoomLevel,
  });

  const { handleMapPress } = useMapInteractions(
    liveTracking,
    onMapPress,
    onManualPointAdd,
  );

  // Auto-fit hooks
  useMapAutoFit(
    isMapReady,
    routes,
    autoFitRoutes,
    fitOnRoutesChange,
    fitToRoutes,
  );
  useMapAutoFollow(liveTracking, mapRef);

  // Fade-in animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: ANIMATION_DURATIONS.fadeIn,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  // Event handlers
  const handleRegionChangeWrapper = useCallback(
    (region: Region) => {
      handleZoomChange(region);
      onRegionChange?.(region);
    },
    [handleZoomChange, onRegionChange],
  );

  const handleRegionChangeComplete = useCallback(
    (region: Region) => {
      onRegionChangeComplete?.(region);
    },
    [onRegionChangeComplete],
  );

  const handleMarkerPress = useCallback(
    (routeId: number, coordinateIndex: number) => {
      onMarkerPress?.(
        `${routeId}-${coordinateIndex}`,
        routeId,
        coordinateIndex,
      );
    },
    [onMarkerPress],
  );

  const handleMediaPress = useCallback(
    (media: CapturedMedia) => {
      onMediaPress?.(media);
    },
    [onMediaPress],
  );

  const handleMapReady = useCallback(() => {
    setIsMapReady(true);
  }, []);

  const toggleFullScreen = useCallback(() => {
    setIsFullScreen(prev => !prev);
  }, []);

  // Calculate map height
  const mapHeight = isFullScreen
    ? MAP_DIMENSIONS.height
    : MAP_DIMENSIONS.defaultHeight;
  const statusMessage = getStatusMessage(routes, liveTracking, capturedMedia);

  return (
    <Animated.View style={{ opacity: fadeAnim }} className={containerClassName}>
      <View
        style={{ height: mapHeight }}
        className={`w-full relative ${mapClassName}`}
      >
        {/* Map View */}
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          initialRegion={initialRegion}
          style={{ flex: 1 }}
          scrollEnabled={scrollEnabled}
          zoomEnabled={zoomEnabled}
          pitchEnabled={pitchEnabled}
          rotateEnabled={rotateEnabled}
          showsUserLocation={showsUserLocation}
          showsMyLocationButton={showsMyLocationButton}
          showsCompass={showsCompass}
          showsScale={showsScale}
          toolbarEnabled={toolbarEnabled}
          onRegionChange={handleRegionChangeWrapper}
          onRegionChangeComplete={handleRegionChangeComplete}
          onPress={handleMapPress}
          onMapReady={handleMapReady}
          customMapStyle={mapStyle}
          onDoublePress={handleMapPress}
        >
          {/* Routes Layer */}
          <MapRoutes
            routes={routes}
            onMarkerPress={handleMarkerPress}
            renderMarker={renderMarker}
          />

          {/* Live Tracking Layer */}
          <LiveTrackingLayer liveTracking={liveTracking} />

          {/* Media Layer */}
          <MediaLayer
            capturedMedia={capturedMedia}
            onMediaPress={handleMediaPress}
            renderMediaMarker={renderMediaMarker}
          />
        </MapView>

        {/* Overlays */}
        {liveTracking && <LiveTrackingStatus liveTracking={liveTracking} />}
        <MediaStatus capturedMedia={capturedMedia} />
        <MapStatusBar
          statusMessage={statusMessage}
          liveTracking={liveTracking}
        />

        {/* Controls */}
        <MapControls
          controls={mergedControls}
          showControls={showControls}
          zoomLevel={zoomLevel}
          minZoomLevel={minZoomLevel}
          maxZoomLevel={maxZoomLevel}
          isFullScreen={isFullScreen}
          liveTracking={liveTracking}
          capturedMedia={capturedMedia}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onFitAll={fitToAll}
          onFitRoutes={fitToRoutes}
          onReset={resetView}
          onGoToCurrentLocation={goToCurrentLocation}
          onFitMedia={fitToCapturedMedia}
          onToggleFullScreen={toggleFullScreen}
          renderCustomControls={renderCustomControls}
        />

        {/* Controls Toggle */}
        <ControlsToggle onPress={toggleControls} />

        {/* Additional Overlays */}
        <ZoomLevelIndicator
          zoomLevel={zoomLevel}
          show={mergedControls.showZoom || false}
        />
        <ShowAllRoutesButton
          show={routes.length > 0 && showAllRoutes}
          onPress={fitToRoutes}
        />
        <DoubleTapHint show={liveTracking?.isTracking || false} />
      </View>
    </Animated.View>
  );
};

export default MapHeader;
export { MAP_DIMENSIONS } from './constants/map.constants';
