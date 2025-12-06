import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Animated } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { MapHeaderProps } from './types/map.types';
import {
  MAP_DIMENSIONS,
  DEFAULT_CONTROLS,
  DEFAULT_MAP_STYLE,
  DEFAULT_AUTO_FIT_PADDING,
  ZOOM_LIMITS,
  ANIMATION_DURATIONS,
} from './constants/map.constants';
import { useMapGPS } from '../../components/GPSLChecker/hooks/useMapGPS';
import { useMapControls } from './hooks/useMapControls';
import { useMapInteractions } from './hooks/useMapInteractions';
import { useMapAutoFit, useMapAutoFollow } from './hooks/useMapEffects';
import { getStatusMessage } from './utils/map.utils';
import { MapRoutes } from './components/MapRoutes';
import { LiveTrackingLayer } from './components/LiveTrackingLayer';
import { MediaLayer } from './components/MediaLayer';
import {
  MapStatusBar,
  LiveTrackingStatus,
  MediaStatus,
  DoubleTapHint,
  ShowAllRoutesButton,
} from './components/MapOverlays';
import {
  MapControls,
  ControlsToggle,
  ZoomIndicator,
} from './components/MapControls';
import { LoadingOverlay } from './components/LoadingOverlay';
import { GPSWarning } from '../../components/GPSLChecker/components/GPSWarning';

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
  onRoutePress,
  mapStyle = DEFAULT_MAP_STYLE,
  containerClassName = 'w-full rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white',
  mapClassName = '',
  autoFitRoutes = true,
  autoFitPadding = DEFAULT_AUTO_FIT_PADDING,
  fitOnRoutesChange = true,
  minZoomLevel = ZOOM_LIMITS.min,
  maxZoomLevel = ZOOM_LIMITS.max,
  renderCustomControls,
  renderMediaMarker,
}) => {
  const mapRef = useRef<MapView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [isMapReady, setIsMapReady] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(fullScreen);
  const [isLoading, setIsLoading] = useState(true);
  const [showGPSWarning, setShowGPSWarning] = useState(false);
  const [warningType, setWarningType] = useState<'permission' | 'service' | 'error'>('permission');

  const mergedControls = { ...DEFAULT_CONTROLS, ...controls };

  const {
    status: gpsStatus,
    hasPermission,
    isLocationEnabled,
    isLoading: isGPSLoading,
    currentLocation,
    error: gpsError,
    requestPermission,
    checkPermission,
    openSettings,
    openLocationSettings,
    goToCurrentLocation,
  } = useMapGPS({
    autoCheck: true,
    requestOnMount: true,
    highAccuracy: true,
    watchPosition: true,
    distanceFilter: 5,
  });

  useEffect(() => {
    if (isMapReady && !isGPSLoading) {
      if (!hasPermission) {
        setWarningType('permission');
        setShowGPSWarning(true);
      } else if (!isLocationEnabled) {
        setWarningType('service');
        setShowGPSWarning(true);
      } else if (gpsStatus === 'error' || gpsError) {
        setWarningType('error');
        setShowGPSWarning(true);
      } else {
        setShowGPSWarning(false);
      }
    }
  }, [isMapReady, hasPermission, isLocationEnabled, gpsStatus, gpsError, isGPSLoading]);

  const handleGoToCurrentLocation = useCallback(async () => {
    if (mapRef.current) {
      await goToCurrentLocation(mapRef);
    }
  }, [goToCurrentLocation]);

  const handleRequestPermission = useCallback(async (): Promise<boolean> => {
    const result = await requestPermission();
    if (result) {
      setTimeout(() => {
        setShowGPSWarning(false);
      }, 1000);
    }
    return result;
  }, [requestPermission]);

  const handleCheckPermission = useCallback(async (): Promise<boolean> => {
    return await checkPermission();
  }, [checkPermission]);

  const {
    zoomLevel,
    showControls,
    fitToRoutes,
    fitToLiveTrack,
    fitToCapturedMedia,
    fitToAll,
    zoomIn,
    zoomOut,
    resetView,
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

  useMapAutoFit(
    isMapReady && !isLoading,
    routes,
    autoFitRoutes,
    fitOnRoutesChange,
    fitToRoutes,
  );
  
  useMapAutoFollow(liveTracking, mapRef);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: ANIMATION_DURATIONS.fadeIn,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const handleRegionChangeWrapper = useCallback(
    (region: Region) => {
      handleZoomChange(region);
      onRegionChange?.(region);
    },
    [handleZoomChange, onRegionChange],
  );

  const handleRegionChangeCompleteWrapper = useCallback(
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
    (media: any) => {
      onMediaPress?.(media);
    },
    [onMediaPress],
  );

  const handleMapReady = useCallback(() => {
    console.log('Map is ready');
    setIsMapReady(true);
    setIsLoading(false);
  }, []);

  const toggleFullScreen = useCallback(() => {
    setIsFullScreen(prev => !prev);
  }, []);

  const mapHeight = isFullScreen
    ? MAP_DIMENSIONS.fullScreenHeight
    : MAP_DIMENSIONS.defaultHeight;
  console.log("SCROLL_VIEW_HEIGHT1",mapHeight)
    

  const statusMessage = getStatusMessage(routes, liveTracking, capturedMedia);
  const shouldShowUserLocation = showsUserLocation && hasPermission && isLocationEnabled;

  return (
    <Animated.View style={{ opacity: fadeAnim }} className={containerClassName}>
      <View
        style={{ height: mapHeight }}
        className={`w-full relative ${mapClassName}`}
      >
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          initialRegion={initialRegion}
          style={{ flex: 1 }}
          scrollEnabled={scrollEnabled}
          zoomEnabled={zoomEnabled}
          pitchEnabled={pitchEnabled}
          rotateEnabled={rotateEnabled}
          showsUserLocation={shouldShowUserLocation}
          showsMyLocationButton={showsMyLocationButton}
          showsCompass={showsCompass}
          showsScale={showsScale}
          toolbarEnabled={toolbarEnabled}
          onRegionChange={handleRegionChangeWrapper}
          onRegionChangeComplete={handleRegionChangeCompleteWrapper}
          onPress={handleMapPress}
          onMapReady={handleMapReady}
          customMapStyle={mapStyle}
          userLocationPriority="high"
          userLocationUpdateInterval={5000}
          followsUserLocation={liveTracking?.isFollowing || false}
        >
          <MapRoutes
            routes={routes}
            onMarkerPress={handleMarkerPress}
            onRoutePress={onRoutePress}
          />

          <LiveTrackingLayer liveTracking={liveTracking} />

          <MediaLayer
            capturedMedia={capturedMedia}
            onMediaPress={handleMediaPress}
            renderMediaMarker={renderMediaMarker}
          />
        </MapView>

        <MapStatusBar
          statusMessage={statusMessage}
          liveTracking={liveTracking}
          gpsStatus={gpsStatus}
          isLocationEnabled={isLocationEnabled}
        />
        
        <LiveTrackingStatus liveTracking={liveTracking} />
        <MediaStatus capturedMedia={capturedMedia} />
        <DoubleTapHint show={liveTracking?.isTracking} />
        
        <ShowAllRoutesButton
          visible={routes.length > 0 && showAllRoutes}
          onPress={fitToRoutes}
        />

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
          onGoToCurrentLocation={handleGoToCurrentLocation}
          onFitMedia={fitToCapturedMedia}
          onFitLiveTrack={fitToLiveTrack}
          onToggleFullScreen={toggleFullScreen}
          renderCustomControls={renderCustomControls}
        />

        <ControlsToggle onPress={toggleControls} />

        <ZoomIndicator show={mergedControls.showZoom} zoomLevel={zoomLevel} />

        <LoadingOverlay isLoading={isLoading || isGPSLoading} />

        <GPSWarning
          isVisible={showGPSWarning}
          hasPermission={hasPermission}
          isLocationEnabled={isLocationEnabled}
          isLoading={isGPSLoading}
          onRequestPermission={handleRequestPermission}
          onCheckPermission={handleCheckPermission}
          onOpenSettings={openSettings}
          onOpenLocationSettings={openLocationSettings}
          onDismiss={() => setShowGPSWarning(false)}
          warningType={warningType}
          title={
            warningType === 'permission' 
              ? 'Map Location Access Required' 
              : warningType === 'service'
              ? 'Location Services Disabled'
              : 'Map Location Error'
          }
          message={
            warningType === 'permission'
              ? 'Enable location to see your position on the map and use tracking features.'
              : warningType === 'service'
              ? 'Location services are disabled. Please enable them to view your location on the map.'
              : gpsError || 'Unable to access location services for the map.'
          }
          autoHideDuration={10000}
        />
      </View>
    </Animated.View>
  );
};

export default MapHeader;
export { MAP_DIMENSIONS } from './constants/map.constants';