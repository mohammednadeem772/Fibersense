// screens/RingDetailScreen.tsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProps } from '../../types';
import { MAP_DIMENSIONS } from '../../components/MapHeader/constants/map.constants';
import { CustomHeader } from '../../components/CustomHeader';
import { useLiveTracking } from '../../hooks/useLiveTracking';
import { useInitialLocation } from '../../hooks/useInitialLocation';
import {
  CAPTURED_MEDIA_KEY,
  COMPLETED_RING_KEY,
  DEVIATION_MEDIA_KEY,
} from '../../storage/storageKeys';
import {
  CapturedMedia,
  LiveTrackingConfig,
} from '../../components/MapHeader/types/map.types';
import { useAppDispatch, useAppSelector } from '../../redux/hook';
import { fetchRingRouteById } from '../../redux/slices/ringRoutesSlice';
import { Block, RingRoute } from '../../interfaces';
import LiveTrackingStatus from './components/LiveTrackingStatus';
import MediaSummary from './components/MediaSummary';
import SurveySummary from './components/SurveySummary';
import LiveTrackingControls from './components/LiveTrackingControls';
import SurveyActions from './components/SurveyActions';
import CompleteButton from './components/CompleteButton';
import { useOptimizedRoutes } from './hooks/useOptimizedRoutes';
import OptimizedMapHeader from './components/OptimizedMapHeader';
import LoadingSpinner from '../../components/LoadingSpinner';

const SCROLL_VIEW_HEIGHT = MAP_DIMENSIONS.defaultHeight + 60;

console.log("SCROLL_VIEW_HEIGHT",SCROLL_VIEW_HEIGHT)

const RingDetailScreen: React.FC<NavigationProps> = ({ navigation, route }) => {
  const { initialRegion, loading: locationLoading } = useInitialLocation();
  const dispatch = useAppDispatch();
  const { currentRoute, loading, error } = useAppSelector(state => state.route);

  const [ringData, setRingData] = useState<RingRoute | null>(null);
  const [capturedMedia, setCapturedMedia] = useState<CapturedMedia[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const block: Block | undefined = route.params?.block;

  useEffect(() => {
    const ring = route?.params?.ring;
    if (ring?.id) {
      console.log('📦 Fetching Ring id:', ring.id);
      dispatch(fetchRingRouteById(ring.id));
    }
  }, [dispatch, route?.params?.ring]);

  useEffect(() => {
    // If your API returns a single block object
    if (currentRoute) {
      setRingData(currentRoute);
      console.log('📦 Ring data loaded:', currentRoute.name);
    }
  }, [currentRoute]);

  // Initialize live tracking
  const {
    isTracking,
    isFollowing,
    currentLocation,
    trackedPoints,
    totalDistance,
    trackingStats,
    startLiveTracking,
    stopLiveTracking,
    toggleFollow,
    updateInterval,
  } = useLiveTracking({
    routeId: Number(ringData?.ringId) || null,
    autoStart: false,
    updateInterval: 5000,
    enableHighAccuracy: true,
    distanceFilter: 5,
  });

  // Load captured media from storage
  const loadCapturedMedia = useCallback(async () => {
    if (!ringData?.id) return;

    try {
      const storedMedia = await AsyncStorage.getItem(
        `${CAPTURED_MEDIA_KEY}${ringData?.id}`,
      );
      if (storedMedia) {
        const media: CapturedMedia[] = JSON.parse(storedMedia);
        setCapturedMedia(media);
        console.log(`📸 Loaded ${media.length} media items`);
      }
    } catch (error) {
      console.error('Error loading captured media:', error);
    }
  }, [ringData?.id]);

  // Update media from deviation screen
  const updateMediaFromDeviation = useCallback(async () => {
    if (!ringData?.id) return;

    try {
      const deviationMedia = await AsyncStorage.getItem(
        `${DEVIATION_MEDIA_KEY}${ringData?.id}`,
      );
      if (deviationMedia) {
        const newMedia: CapturedMedia[] = JSON.parse(deviationMedia);
        setCapturedMedia(newMedia);
        console.log(`🔄 Updated ${newMedia.length} media items from deviation`);
      }
    } catch (error) {
      console.error('Error updating media from deviation:', error);
    }
  }, [ringData?.id]);

  // Setup media loading and focus listener
  useEffect(() => {
    if (ringData?.id) {
      loadCapturedMedia();

      const unsubscribe = navigation.addListener('focus', () => {
        updateMediaFromDeviation();
      });

      return unsubscribe;
    }
  }, [ringData?.id, loadCapturedMedia, updateMediaFromDeviation, navigation]);

  // Convert ringData route to map route
  const mapRoutes = useOptimizedRoutes(ringData);

  // Convert captured media to map format
  const mapMedia = useMemo((): CapturedMedia[] => {
    return capturedMedia.map((media, index) => ({
      id: index,
      type: media.type,
      uri: media.uri,
      location: media.location,
      timestamp: media.timestamp,
      title: media.title,
      description: media.description,
    }));
  }, [capturedMedia]);

  // GPS and distance data
  const mergedGPS = useMemo(
    () => ({
      completed: block?.gps?.completed ?? ringData?.gps?.completed ?? 0,
      total: block?.gps?.total ?? ringData?.gps?.total ?? 0,
    }),
    [block, ringData],
  );

  const mergedDistance = useMemo(
    () => ({
      covered: block?.distance?.covered ?? ringData?.distance?.covered ?? 0,
      total: block?.distance?.total ?? ringData?.distance?.total ?? 0,
    }),
    [block, ringData],
  );

  // Handle start tracking
  const handleStartTracking = useCallback(async (): Promise<void> => {
    if (isTracking) return;
    console.log('▶️ Starting live tracking...');
    await startLiveTracking();
  }, [isTracking, startLiveTracking]);

  // Handle stop tracking with confirmation
  const handleStopTracking = useCallback(() => {
    if (trackedPoints.length === 0) {
      stopLiveTracking();
      return;
    }

    Alert.alert(
      'Stop Live Tracking',
      `Stop tracking? You have captured ${trackedPoints.length} points over ${
        trackingStats.duration
      } seconds.\n\nTotal distance: ${(totalDistance / 1000).toFixed(2)}km`,
      [
        { text: 'Continue Tracking', style: 'cancel' },
        {
          text: 'Stop Tracking',
          style: 'destructive',
          onPress: stopLiveTracking,
        },
      ],
    );
  }, [trackedPoints, trackingStats, totalDistance, stopLiveTracking]);

  // Live tracking configuration for map
  const liveTrackingConfig = useMemo((): LiveTrackingConfig | undefined => {
    if (!ringData) return undefined;

    return {
      isTracking,
      isFollowing,
      currentLocation: currentLocation
        ? {
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            accuracy: currentLocation.accuracy,
          }
        : undefined,
      trackedPoints: trackedPoints.map(point => ({
        latitude: point.latitude,
        longitude: point.longitude,
        accuracy: point.accuracy,
      })),
      onStartTracking: handleStartTracking,
      onStopTracking: handleStopTracking,
      onToggleFollow: toggleFollow,
    };
  }, [
    ringData,
    isTracking,
    isFollowing,
    currentLocation,
    trackedPoints,
    handleStartTracking, // ✅ Added
    handleStopTracking, // ✅ Added
    toggleFollow,
  ]);

  // Navigate to capture deviation
  const handleNavigateToCaptureDeviation = useCallback(() => {
    console.log('📸 Navigating to capture deviation');
    navigation.navigate('CaptureDeviation', {
      ringId: ringData?.id,
      currentLocation: currentLocation,
    });
  }, [navigation, ringData?.id, currentLocation]);

  // Handle media press
  const handleMediaPress = useCallback((media: CapturedMedia) => {
    Alert.alert(
      'Captured Media',
      `Type: ${media.type.toUpperCase()}\nDate: ${new Date(
        media.timestamp,
      ).toLocaleString()}\nLocation: ${media.location.latitude.toFixed(
        5,
      )}, ${media.location.longitude.toFixed(5)}`,
      [{ text: 'OK' }],
    );
  }, []);

  // Complete ringData and save all data
  const completeRing = useCallback(async () => {
    if (isTracking) {
      Alert.alert(
        'Tracking Active',
        'Please stop live tracking before completing the ringData?.',
        [{ text: 'OK' }],
      );
      return;
    }

    try {
      setIsLoading(true);

      const completedRingData = {
        ringId: ringData?.id,
        ringName: ringData?.name,
        completedAt: new Date().toISOString(),
        trackedPoints,
        capturedMedia: mapMedia,
        totalDistance,
        trackingDuration: trackingStats.duration,
        pointsCount: trackedPoints.length,
        startTime: trackingStats.startTime,
        completed: false // false is in progress or true is completed
      };

      console.log("completedRingData",completedRingData);

      await AsyncStorage.setItem(
        `${COMPLETED_RING_KEY}${ringData?.id}`,
        JSON.stringify(completedRingData),
      );

      // Clear temporary storage
      await AsyncStorage.removeItem(`${CAPTURED_MEDIA_KEY}${ringData?.id}`);
      await AsyncStorage.removeItem(`${DEVIATION_MEDIA_KEY}${ringData?.id}`);

      Alert.alert(
        'Ring Completed!',
        `Survey data saved successfully!\n\n• ${
          trackedPoints.length
        } tracking points\n• ${capturedMedia.length} media items\n• ${(
          totalDistance / 1000
        ).toFixed(2)}km total distance\n• ${
          trackingStats.duration
        } seconds tracking time`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch (error) {
      console.error('Error completing ringData:', error);
      Alert.alert('Error', 'Failed to complete ringData?. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [
    isTracking,
    ringData,
    trackedPoints,
    mapMedia,
    totalDistance,
    trackingStats,
    capturedMedia,
    navigation,
  ]);

  // Loading state
  if (loading || locationLoading || !initialRegion) {
    return (
      <LoadingSpinner
        text="Loading ring data data..."
        color="#000"
        size="large"
      />
    );
  }

  // Error state
  if (error) {
    return (
      <LoadingSpinner
        text="Failed to load ring route data"
        color="#DC2626"
        size="large"
      />
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Sticky Map Header */}
      <View className="absolute top-0 left-0 right-0 p-2 bg-white z-10">
        <CustomHeader
          title={ringData?.name || 'Ring Details'}
          showBackButton={true}
          chipLabel={ringData?.status || 'Pending'}
          chipColor="#10B981"
          chipPosition="right"
          headerStyle="minimal"
        />

        <OptimizedMapHeader
          initialRegion={initialRegion}
          routes={mapRoutes}
          capturedMedia={mapMedia}
          liveTracking={liveTrackingConfig}
          onMediaPress={handleMediaPress}
        />
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1, marginTop: SCROLL_VIEW_HEIGHT }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Live Tracking Status */}
        {isTracking && (
          <LiveTrackingStatus
            trackedPoints={trackedPoints}
            trackingStats={trackingStats}
            totalDistance={totalDistance}
            currentLocation={currentLocation}
            onStop={handleStopTracking}
          />
        )}

        {/* Captured Media Summary */}
        {capturedMedia.length > 0 && (
          <MediaSummary
            capturedMedia={capturedMedia}
            onAddMore={handleNavigateToCaptureDeviation}
          />
        )}

        {/* Survey Summary */}
        <SurveySummary
          ringData={ringData as RingRoute}
          gps={mergedGPS}
          distance={mergedDistance}
        />

        {/* Live Tracking Controls */}
        <LiveTrackingControls
          isTracking={isTracking}
          isFollowing={isFollowing}
          isLoading={isLoading}
          updateInterval={updateInterval}
          onStartTracking={handleStartTracking}
          onStopTracking={handleStopTracking}
          onToggleFollow={toggleFollow}
        />

        {/* Survey Actions */}
        <SurveyActions
          capturedMediaCount={capturedMedia.length}
          onCaptureDeviation={handleNavigateToCaptureDeviation}
          onAddBOQ={() =>
            navigation.navigate('BOQ', { ringId: ringData?.id || null })
          }
        />

        {/* Complete Button */}
        <CompleteButton
          isLoading={isLoading}
          isTracking={isTracking}
          onComplete={completeRing}
        />
      </ScrollView>
    </View>
  );
};

export default RingDetailScreen;
