// components/MapHeader.tsx
import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  Animated,
  Alert,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import MapView, {
  Polyline,
  Marker,
  PROVIDER_GOOGLE,
  Region,
  MapPressEvent,
  LatLng,
} from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');
export const MAP_HEIGHT = width * 0.9;

interface RouteCoordinate {
  id: string;
  color: string;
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

interface MapControls {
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

interface LiveTrackingProps {
  routeId: string;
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

interface CapturedMedia {
  uri: string;
  type: 'photo' | 'video';
  timestamp: number;
  location: {
    latitude: number;
    longitude: number;
  };
  title?: string;
}

interface MapHeaderProps {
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
    routeId: string,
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
    routeId: string,
    index: number,
  ) => React.ReactNode;
  renderMediaMarker?: (media: CapturedMedia, index: number) => React.ReactNode;
}

export const MapHeader: React.FC<MapHeaderProps> = ({
  initialRegion,
  routes = [],
  fullScreen = false, // default false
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
  controls = {
    showZoom: true,
    showFit: true,
    showReset: true,
    showLayers: false,
    showCurrentLocation: false,
    showScale: true,
    showCompass: true,
    showLiveTracking: true,
    position: 'top-right',
    showFullScreen: false,
  },
  onMapPress,
  onRegionChange,
  onRegionChangeComplete,
  onMarkerPress,
  onMediaPress,
  onManualPointAdd,
  mapStyle = defaultMapStyle,
  containerClassName = 'w-full rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white',
  mapClassName = '',
  autoFitRoutes = true,
  autoFitPadding = { top: 50, right: 50, bottom: 50, left: 50 },
  fitOnRoutesChange = true,
  minZoomLevel = 0,
  maxZoomLevel = 20,
  renderCustomControls,
  renderMarker,
  renderMediaMarker,
}) => {
  const mapRef = useRef<MapView>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(calculateZoomLevel(initialRegion));
  const [lastTap, setLastTap] = useState<number | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // internal state for full-screen toggle
  const [isFullScreen, setIsFullScreen] = useState(fullScreen);

  const toggleFullScreen = () => setIsFullScreen(prev => !prev);

  // Calculate zoom level from region
  function calculateZoomLevel(region: Region): number {
    return Math.round(Math.log(360 / region.longitudeDelta) / Math.LN2);
  }

  // Auto-fit when routes change or component mounts
  useEffect(() => {
    if (
      isMapReady &&
      routes.length > 0 &&
      (autoFitRoutes || fitOnRoutesChange)
    ) {
      setTimeout(() => {
        fitToRoutes();
      }, 1000);
    }
  }, [routes, isMapReady, autoFitRoutes, fitOnRoutesChange, fitToRoutes]);

  // Auto-follow when tracking and following mode is enabled
  useEffect(() => {
    if (
      liveTracking?.isFollowing &&
      liveTracking?.currentLocation &&
      mapRef.current
    ) {
      mapRef.current.animateToRegion(
        {
          ...liveTracking.currentLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500,
      );
    }
  }, [liveTracking?.currentLocation, liveTracking?.isFollowing]);

  // Auto-fit to captured media when new media is added
  useEffect(() => {
    if (capturedMedia.length > 0 && isMapReady) {
      // Optional: Auto-fit to media when it's added
      // fitToCapturedMedia();
    }
  }, [capturedMedia.length, isMapReady]);

  // Fade in animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  // Fit map to show all routes
  const fitToRoutes = useCallback(() => {
    if (!mapRef.current || routes.length === 0) {
      Alert.alert('Info', 'No routes available to fit');
      return;
    }

    const allCoordinates = routes
      .filter(route => route.isVisible !== false)
      .flatMap(route => route.coords);

    if (allCoordinates.length === 0) {
      Alert.alert('Info', 'No visible route coordinates');
      return;
    }

    const coordinates = allCoordinates.map(coord => ({
      latitude: coord.latitude,
      longitude: coord.longitude,
    }));

    mapRef.current.fitToCoordinates(coordinates, {
      edgePadding: autoFitPadding,
      animated: true,
    });

    // console.log(`🗺️ Fit map to ${coordinates.length} route coordinates`);
  }, [routes, autoFitPadding]);

  // Fit to live tracking points
  const fitToLiveTrack = useCallback(() => {
    if (
      !mapRef.current ||
      !liveTracking?.trackedPoints ||
      liveTracking.trackedPoints.length === 0
    ) {
      Alert.alert('Info', 'No tracked points available');
      return;
    }

    mapRef.current.fitToCoordinates(liveTracking.trackedPoints, {
      edgePadding: autoFitPadding,
      animated: true,
    });

    // console.log(
    //   `📍 Fit map to ${liveTracking.trackedPoints.length} tracked points`,
    // );
  }, [liveTracking?.trackedPoints, autoFitPadding]);

  // Fit to captured media
  const fitToCapturedMedia = useCallback(() => {
    if (!mapRef.current || capturedMedia.length === 0) {
      Alert.alert('Info', 'No captured media available');
      return;
    }

    const mediaCoordinates = capturedMedia.map(media => ({
      latitude: media.location.latitude,
      longitude: media.location.longitude,
    }));

    mapRef.current.fitToCoordinates(mediaCoordinates, {
      edgePadding: autoFitPadding,
      animated: true,
    });

    // console.log(`📷 Fit map to ${capturedMedia.length} media locations`);
  }, [capturedMedia, autoFitPadding]);

  // Fit to everything (routes + tracking + media)
  const fitToAll = useCallback(() => {
    if (!mapRef.current) return;

    const allCoordinates: LatLng[] = [];

    // Add route coordinates
    routes
      .filter(route => route.isVisible !== false)
      .forEach(route => {
        route.coords.forEach(coord => {
          allCoordinates.push({
            latitude: coord.latitude,
            longitude: coord.longitude,
          });
        });
      });

    // Add tracked points
    if (liveTracking?.trackedPoints) {
      liveTracking.trackedPoints.forEach(point => {
        allCoordinates.push({
          latitude: point.latitude,
          longitude: point.longitude,
        });
      });
    }

    // Add media locations
    capturedMedia.forEach(media => {
      allCoordinates.push({
        latitude: media.location.latitude,
        longitude: media.location.longitude,
      });
    });

    // Add current location if available
    if (liveTracking?.currentLocation) {
      allCoordinates.push({
        latitude: liveTracking.currentLocation.latitude,
        longitude: liveTracking.currentLocation.longitude,
      });
    }

    if (allCoordinates.length === 0) {
      Alert.alert('Info', 'No content available to fit');
      return;
    }

    mapRef.current.fitToCoordinates(allCoordinates, {
      edgePadding: autoFitPadding,
      animated: true,
    });

    // console.log(`🌍 Fit map to ${allCoordinates.length} total coordinates`);
  }, [routes, liveTracking, capturedMedia, autoFitPadding]);

  // Zoom functions
  const zoomIn = useCallback(() => {
    if (zoomLevel >= maxZoomLevel) {
      Alert.alert('Info', 'Maximum zoom level reached');
      return;
    }

    mapRef.current?.getCamera().then(camera => {
      const newCamera = {
        ...camera,
        zoom: camera.zoom ? camera.zoom + 1 : 1,
      };
      mapRef.current?.animateCamera(newCamera, { duration: 300 });
      setZoomLevel(prev => prev + 1);
    });
  }, [zoomLevel, maxZoomLevel]);

  const zoomOut = useCallback(() => {
    if (zoomLevel <= minZoomLevel) {
      Alert.alert('Info', 'Minimum zoom level reached');
      return;
    }

    mapRef.current?.getCamera().then(camera => {
      const newCamera = {
        ...camera,
        zoom: camera.zoom ? camera.zoom - 1 : 1,
      };
      mapRef.current?.animateCamera(newCamera, { duration: 300 });
      setZoomLevel(prev => prev - 1);
    });
  }, [zoomLevel, minZoomLevel]);

  // Reset to initial view
  const resetView = useCallback(() => {
    mapRef.current?.animateToRegion(initialRegion, 300);
    setZoomLevel(calculateZoomLevel(initialRegion));
    // console.log('🔄 Map view reset to initial region');
  }, [initialRegion]);

  // Go to current location
  const goToCurrentLocation = useCallback(() => {
    if (liveTracking?.currentLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          ...liveTracking.currentLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500,
      );
      // console.log('📍 Centered map on current location');
    } else {
      Alert.alert('Info', 'Current location not available');
    }
  }, [liveTracking?.currentLocation]);

  // Handle map press for manual point addition during tracking
  const handleMapPress = useCallback(
    (event: MapPressEvent) => {
      onMapPress?.(event);

      // Double tap detection for manual point addition
      const now = Date.now();
      if (lastTap && now - lastTap < 300) {
        // Double tap detected
        const { coordinate } = event.nativeEvent;

        if (liveTracking?.isTracking) {
          Alert.alert(
            'Add Manual Point',
            `Add manual tracking point at this location?\n\nLat: ${coordinate.latitude.toFixed(
              6,
            )}\nLng: ${coordinate.longitude.toFixed(6)}`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Add Point',
                onPress: () => {
                  liveTracking.onAddManualPoint?.(coordinate);
                  onManualPointAdd?.(coordinate);
                },
              },
            ],
          );
        }
      }
      setLastTap(now);
    },
    [onMapPress, liveTracking, lastTap, onManualPointAdd],
  );

  // Event handlers
  const handleRegionChange = useCallback(
    (region: Region) => {
      setZoomLevel(calculateZoomLevel(region));
      onRegionChange?.(region);
    },
    [onRegionChange],
  );

  const handleRegionChangeComplete = useCallback(
    (region: Region) => {
      onRegionChangeComplete?.(region);
    },
    [onRegionChangeComplete],
  );

  const handleMarkerPress = useCallback(
    (routeId: string, coordinateIndex: number) => {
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
    // console.log('🗺️ Map is ready');
  }, []);

  // Toggle controls visibility
  const toggleControls = useCallback(() => {
    setShowControls(prev => !prev);
  }, []);

  // Default marker renderer
  const renderDefaultMarker = useCallback(
    (
      coordinate: any,
      color: string,
      routeId: string,
      index: number,
      totalPoints: number,
    ) => {
      const isFirst = index === 0;
      const isLast = index === totalPoints - 1;
      const isStation = coordinate.isStation || (!isFirst && !isLast);

      return (
        <Marker
          key={`${routeId}-${index}`}
          coordinate={coordinate}
          title={
            coordinate.title || (isFirst ? 'Start' : isLast ? 'End' : 'Station')
          }
          description={coordinate.description}
          onPress={() => handleMarkerPress(routeId, index)}
        >
          <View className="items-center justify-center">
            {/* Station Marker */}
            {isStation && (
              <View
                className="border-2 border-white shadow-sm shadow-black"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: color,
                }}
              />
            )}

            {/* Start Marker */}
            {isFirst && (
              <View className="items-center">
                <View
                  className="border-2 border-white shadow-lg shadow-black/30"
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: color,
                  }}
                />
                <View className="mt-1 bg-black/70 px-1 py-0.5 rounded">
                  <Text className="text-white text-xs font-bold">Start</Text>
                </View>
              </View>
            )}

            {/* End Marker */}
            {isLast && totalPoints > 1 && (
              <View className="items-center">
                <View
                  className="border-2 border-white shadow-lg shadow-black/30"
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: color,
                  }}
                />
                <View className="mt-1 bg-black/70 px-1 py-0.5 rounded">
                  <Text className="text-white text-xs font-bold">End</Text>
                </View>
              </View>
            )}
          </View>
        </Marker>
      );
    },
    [handleMarkerPress],
  );

  // Default media marker renderer
  const renderDefaultMediaMarker = useCallback(
    (media: CapturedMedia, index: number) => (
      <Marker
        key={`media-${media.timestamp}-${index}`}
        coordinate={media.location}
        onPress={() => handleMediaPress(media)}
        tracksViewChanges={false}
      >
        <View className="items-center justify-center">
          <View
            className={`w-10 h-10 rounded-full border-2 border-white items-center justify-center shadow-lg ${
              media.type === 'photo' ? 'bg-blue-500' : 'bg-red-500'
            }`}
          >
            <Text className="text-white text-lg">
              {media.type === 'photo' ? '📷' : '🎥'}
            </Text>
          </View>
          <View className="absolute -bottom-1 bg-black/80 px-2 py-1 rounded">
            <Text className="text-white text-xs font-bold">{index + 1}</Text>
          </View>
          {media.title && (
            <View className="absolute -top-8 bg-black/80 px-2 py-1 rounded">
              <Text className="text-white text-xs">{media.title}</Text>
            </View>
          )}
        </View>
      </Marker>
    ),
    [handleMediaPress],
  );

  // Control position classes
  const getControlPositionClass = () => {
    switch (controls.position) {
      case 'top-left':
        return 'top-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      default: // top-right
        return 'top-4 right-4';
    }
  };

  // Get status message based on tracking state
  const getStatusMessage = () => {
    if (liveTracking?.isTracking) {
      return `Tracking: ${liveTracking.trackedPoints?.length || 0} points`;
    }
    if (capturedMedia.length > 0) {
      return `Media: ${capturedMedia.length} items`;
    }
    if (routes.length > 0) {
      return `Routes: ${routes.length}`;
    }
    return 'Ready';
  };
  const mapHeight = isFullScreen ? height : MAP_HEIGHT;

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
          showsUserLocation={showsUserLocation}
          showsMyLocationButton={showsMyLocationButton}
          showsCompass={showsCompass}
          showsScale={showsScale}
          toolbarEnabled={toolbarEnabled}
          onRegionChange={handleRegionChange}
          onRegionChangeComplete={handleRegionChangeComplete}
          onPress={handleMapPress}
          onMapReady={handleMapReady}
          customMapStyle={mapStyle}
          onDoublePress={handleMapPress} // Add double press handler
        >
          {/* Render routes and their markers */}
          {routes
            .filter(route => route.isVisible !== false)
            .map(route => {
              // console.log("Routes-->",route?.coords)
              return (
                <React.Fragment key={route.id}>
                  {/* Route Line */}
                  <Polyline
                    coordinates={route.coords}
                    strokeColor={route.color}
                    strokeWidth={route.strokeWidth || 6}
                    lineCap={route.lineCap || 'round'}
                    lineJoin={route.lineJoin || 'round'}
                  />

                  {/* Route Markers - from route coordinates */}
                  {route.coords.map((coord, index) =>
                    renderMarker
                      ? renderMarker(
                          {
                            coordinate: coord,
                            color: route.color,
                            title: coord.title,
                            description: coord.description,
                            isStation: coord.isStation,
                            isFirst: index === 0,
                            isLast: index === route.coords.length - 1,
                          },
                          route.id,
                          index,
                        )
                      : renderDefaultMarker(
                          coord,
                          route.color,
                          route.id,
                          index,
                          route.coords.length,
                        ),
                  )}
                </React.Fragment>
              );
            })}

          {/* Live Tracking Polyline */}
          {liveTracking?.trackedPoints &&
            liveTracking.trackedPoints.length > 0 && (
              <Polyline
                coordinates={liveTracking.trackedPoints}
                strokeColor="#22C55E"
                strokeWidth={4}
                lineCap="round"
                lineJoin="round"
              />
            )}

          {/* Current Location Marker */}
          {liveTracking?.currentLocation && (
            <Marker
              coordinate={liveTracking.currentLocation}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}
            >
              <View className="items-center justify-center">
                <View className="w-8 h-8 bg-green-500 rounded-full border-2 border-white shadow-lg items-center justify-center">
                  <View className="w-2 h-2 bg-white rounded-full" />
                </View>
                {liveTracking.currentLocation.accuracy && (
                  <View className="mt-1 bg-black/70 px-2 py-1 rounded">
                    <Text className="text-white text-xs">
                      ±{liveTracking.currentLocation.accuracy.toFixed(0)}m
                    </Text>
                  </View>
                )}
              </View>
            </Marker>
          )}

          {/* Live Tracking Points */}
          {liveTracking?.trackedPoints &&
            liveTracking.trackedPoints.map((point, index) => (
              <Marker
                key={`tracked-${index}`}
                coordinate={point}
                anchor={{ x: 0.5, y: 0.5 }}
                tracksViewChanges={false}
              >
                <View className="w-3 h-3 bg-green-400 rounded-full border border-white" />
              </Marker>
            ))}

          {/* Captured Media Markers */}
          {capturedMedia.map((media, index) =>
            renderMediaMarker
              ? renderMediaMarker(media, index)
              : renderDefaultMediaMarker(media, index),
          )}
        </MapView>

        {/* Live Tracking Status */}
        {liveTracking?.isTracking && (
          <View className="absolute top-4 left-4 bg-red-500 px-3 py-2 rounded-lg shadow-lg">
            <View className="flex-row items-center">
              <View className="w-2 h-2 bg-white rounded-full animate-pulse mr-2" />
              <Text className="text-white text-sm font-bold">
                LIVE TRACKING
              </Text>
            </View>
            {liveTracking.trackedPoints && (
              <Text className="text-white text-xs mt-1">
                {liveTracking.trackedPoints.length} points captured
              </Text>
            )}
            {liveTracking.currentLocation?.accuracy && (
              <Text className="text-white text-xs">
                Accuracy: ±{liveTracking.currentLocation.accuracy.toFixed(0)}m
              </Text>
            )}
          </View>
        )}

        {/* Captured Media Status */}
        {capturedMedia.length > 0 && (
          <View className="absolute top-20 left-4 bg-blue-500 px-3 py-2 rounded-lg shadow-lg">
            <Text className="text-white text-sm font-bold">
              {capturedMedia.length} Media Captured
            </Text>
            <Text className="text-white text-xs mt-1">
              {capturedMedia.filter(m => m.type === 'photo').length} photos,{' '}
              {capturedMedia.filter(m => m.type === 'video').length} videos
            </Text>
          </View>
        )}

        {/* Map Status Bar */}
        <View className="absolute top-4 right-4 left-4 flex-row justify-between items-center">
          <View className="bg-black/70 px-2 py-1 rounded">
            <Text className="text-white text-xs">{getStatusMessage()}</Text>
          </View>
          {liveTracking?.isTracking && liveTracking.currentLocation && (
            <View className="bg-green-600 px-2 py-1 rounded">
              <Text className="text-white text-xs">
                {liveTracking.currentLocation.accuracy
                  ? `±${liveTracking.currentLocation.accuracy.toFixed(0)}m`
                  : 'GPS'}
              </Text>
            </View>
          )}
        </View>

        {/* Controls Overlay */}
        {showControls && (
          <View
            className={`absolute ${getControlPositionClass()} items-center gap-2`}
            style={{ maxHeight: '80%' }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ alignItems: 'center', gap: 8 }}
            >
              {/* Custom Controls */}
              {renderCustomControls?.()}

              {/* Full Screen Toggle Button */}
              {controls.showFullScreen && (
                <TouchableOpacity
                  className="w-10 h-10 bg-white rounded-lg items-center justify-center shadow-lg shadow-black/20"
                  onPress={toggleFullScreen}
                >
                  {isFullScreen ? (
                    <Icon name="contract-outline" size={20} color="#000" />
                  ) : (
                    <Icon name="scan-outline" size={20} color="#000" />
                  )}
                </TouchableOpacity>
              )}
              {/* Zoom Controls */}
              {controls.showZoom && (
                <View className="bg-white rounded-lg shadow-lg shadow-black/20 p-1">
                  <TouchableOpacity
                    className={`w-10 h-10 bg-white rounded-md items-center justify-center border border-gray-200 ${
                      zoomLevel >= maxZoomLevel ? 'opacity-50' : ''
                    }`}
                    onPress={zoomIn}
                    disabled={zoomLevel >= maxZoomLevel}
                  >
                    <Text className="text-lg font-bold text-gray-700">+</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className={`w-10 h-10 bg-white rounded-md items-center justify-center border border-gray-200 mt-1 ${
                      zoomLevel <= minZoomLevel ? 'opacity-50' : ''
                    }`}
                    onPress={zoomOut}
                    disabled={zoomLevel <= minZoomLevel}
                  >
                    <Text className="text-lg font-bold text-gray-700">-</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Action Controls */}
              <View className="flex flex-col gap-2">
                {/* Fit All Button */}
                <TouchableOpacity
                  className="w-10 h-10 bg-purple-500 rounded-lg items-center justify-center shadow-lg shadow-black/20"
                  onPress={fitToAll}
                >
                  <Text className="text-xs font-bold text-white">🌍</Text>
                </TouchableOpacity>

                {controls.showFit && (
                  <TouchableOpacity
                    className="w-10 h-10 bg-blue-500 rounded-lg items-center justify-center shadow-lg shadow-black/20"
                    onPress={fitToRoutes}
                  >
                    <Text className="text-xs font-bold text-white">Fit</Text>
                  </TouchableOpacity>
                )}

                {controls.showReset && (
                  <TouchableOpacity
                    className="w-10 h-10 bg-blue-500 rounded-lg items-center justify-center shadow-lg shadow-black/20"
                    onPress={resetView}
                  >
                    <Text className="text-xs font-bold text-white">⟲</Text>
                  </TouchableOpacity>
                )}

                {controls.showCurrentLocation && (
                  <TouchableOpacity
                    className="w-10 h-10 bg-blue-500 rounded-lg items-center justify-center shadow-lg shadow-black/20"
                    onPress={goToCurrentLocation}
                  >
                    <Text className="text-xs font-bold text-white">📍</Text>
                  </TouchableOpacity>
                )}

                {/* Show Media Button */}
                {capturedMedia.length > 0 && (
                  <TouchableOpacity
                    className="w-10 h-10 bg-purple-500 rounded-lg items-center justify-center shadow-lg shadow-black/20"
                    onPress={fitToCapturedMedia}
                  >
                    <Text className="text-xs font-bold text-white">📷</Text>
                  </TouchableOpacity>
                )}

                {/* Live Tracking Controls */}
                {controls.showLiveTracking && liveTracking && (
                  <>
                    <TouchableOpacity
                      className={`w-10 h-10 rounded-lg items-center justify-center shadow-lg shadow-black/20 ${
                        liveTracking.isTracking ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      onPress={
                        liveTracking.isTracking
                          ? liveTracking.onStopTracking
                          : liveTracking.onStartTracking
                      }
                    >
                      <Text className="text-xs font-bold text-white">
                        {liveTracking.isTracking ? '⏹' : '▶'}
                      </Text>
                    </TouchableOpacity>

                    {liveTracking.isTracking && (
                      <TouchableOpacity
                        className={`w-10 h-10 rounded-lg items-center justify-center shadow-lg shadow-black/20 ${
                          liveTracking.isFollowing
                            ? 'bg-blue-500'
                            : 'bg-gray-500'
                        }`}
                        onPress={liveTracking.onToggleFollow}
                      >
                        <Text className="text-xs font-bold text-white">
                          {liveTracking.isFollowing ? '🔒' : '🔓'}
                        </Text>
                      </TouchableOpacity>
                    )}

                    {liveTracking.trackedPoints &&
                      liveTracking.trackedPoints.length > 0 && (
                        <TouchableOpacity
                          className="w-10 h-10 bg-green-500 rounded-lg items-center justify-center shadow-lg shadow-black/20"
                          onPress={fitToLiveTrack}
                        >
                          <Text className="text-xs font-bold text-white">
                            📈
                          </Text>
                        </TouchableOpacity>
                      )}
                  </>
                )}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Toggle Controls Button */}
        <TouchableOpacity
          className="absolute bottom-4 left-4 w-10 h-10 bg-white rounded-lg items-center justify-center shadow-lg shadow-black/20 border border-gray-200"
          onPress={toggleControls}
        >
          <Text className="text-sm">⚙️</Text>
        </TouchableOpacity>

        {/* Zoom Level Indicator */}
        {controls.showZoom && (
          <View className="absolute bottom-4 right-4 bg-white/90 px-2 py-1 rounded">
            <Text className="text-xs text-gray-700 font-medium">
              Zoom: {zoomLevel.toFixed(1)}
            </Text>
          </View>
        )}

        {/* Fit Routes Button */}
        {routes.length > 0 && showAllRoutes && (
          <TouchableOpacity
            className="absolute top-4 left-4 bg-white px-3 py-2 rounded-lg shadow-lg shadow-black/20 border border-gray-200 flex-row items-center"
            onPress={fitToRoutes}
          >
            <Text className="text-sm font-medium text-gray-700">
              Show All Routes
            </Text>
          </TouchableOpacity>
        )}

        {/* Double Tap Hint */}
        {liveTracking?.isTracking && (
          <View className="absolute bottom-16 left-4 bg-black/70 px-3 py-2 rounded-lg">
            <Text className="text-white text-xs">
              Double tap map to add manual point
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
};

const defaultMapStyle = [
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

export default MapHeader;
