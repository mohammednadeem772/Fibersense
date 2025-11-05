// screens/RingDetailScreen.tsx - COMPLETE FIXED VERSION
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Block, NavigationProps, RingRoute } from '../types';
import { MAP_HEIGHT, MapHeader } from '../components/MapHeader';
import { DynamicCard } from '../components/DynamicCard';
import CustomButton from '../components/CustomButton';
import { CustomHeader } from '../components/CustomHeader';
import { useLiveTracking } from '../hooks/useLiveTracking';
import { useInitialLocation } from '../hooks/useInitialLocation';

const scrollViewHight = MAP_HEIGHT + 30;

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

const RingDetailScreen: React.FC<NavigationProps> = ({ navigation, route }) => {
  const { initialRegion, loading } = useInitialLocation();
  const [ring, setRing] = useState<RingRoute | null>(null);
  const [capturedMedia, setCapturedMedia] = useState<CapturedMedia[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const block: Block | undefined = route.params?.block;

  // Initialize live tracking with proper configuration
  const {
    isTracking,
    isFollowing,
    currentLocation,
    trackedPoints,
    // locationPermission,
    totalDistance,
    trackingStats,
    startLiveTracking,
    stopLiveTracking,
    toggleFollow,
    // addManualPoint,
    // getCurrentPosition,
    // requestLocationPermission,
    // routeId,
    updateInterval,
  } = useLiveTracking({
    routeId: ring?.id || 'unknown-ring',
    autoStart: false,
    updateInterval: 5000,
    enableHighAccuracy: true,
    distanceFilter: 5,
  });

  // Load captured media from storage
  const loadCapturedMedia = useCallback(async () => {
    try {
      if (!ring?.id) return;

      const storedMedia = await AsyncStorage.getItem(`captured_media_${ring.id}`);
      if (storedMedia) {
        const media = JSON.parse(storedMedia);
        setCapturedMedia(media);
        // console.log(`📸 Loaded ${media.length} media items for ring ${ring.id}`);
      }
    } catch (error) {
      console.error('Error loading captured media:', error);
    }
  }, [ring?.id]);

  // Update media when new items are added from CaptureDeviationScreen
  const updateMediaFromDeviation = useCallback(async () => {
    try {
      if (!ring?.id) return;

      const deviationMedia = await AsyncStorage.getItem(`deviation_media_${ring.id}`);
      if (deviationMedia) {
        const newMedia = JSON.parse(deviationMedia);
        setCapturedMedia(newMedia);
        // console.log(`🔄 Updated media from deviation: ${newMedia.length} items`);
      }
    } catch (error) {
      console.error('Error updating media from deviation:', error);
    }
  }, [ring?.id]);

  useEffect(() => {
    if (route?.params?.ring) {
      setRing(route.params.ring);
    }
  }, [route?.params?.ring]);

  useEffect(() => {
    if (ring?.id) {
      loadCapturedMedia();

      // Set up focus listener to refresh media when returning from CaptureDeviationScreen
      const unsubscribe = navigation.addListener('focus', () => {
        updateMediaFromDeviation();
      });

      return unsubscribe;
    }
  }, [ring?.id, loadCapturedMedia, updateMediaFromDeviation, navigation]);

  const mergedGPS = {
    completed: block?.gps.completed ?? 0,
    total: block?.gps.total ?? 0,
  };

  const mergedDistance = {
    covered: block?.distance.covered ?? 0,
    total: block?.distance.total ?? 0,
  };

  // Enhanced manual location capture
  // const captureCurrentLocation = async () => {
  //   try {
  //     setIsLoading(true);
  //     const position = await getCurrentPosition();
  //     addManualPoint(position);

  //     Alert.alert(
  //       'Location Captured',
  //       `Manual point added successfully!\n\nLat: ${position.latitude.toFixed(6)}\nLng: ${position.longitude.toFixed(6)}`,
  //       [{ text: 'OK' }]
  //     );
  //   } catch (error: any) {
  //     console.error('Error capturing location:', error);
  //     Alert.alert('Error', error.message || 'Failed to capture current location');
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // Handle media press from map
  const handleMediaPress = (media: CapturedMedia) => {
    Alert.alert(
      'Captured Media',
      `Type: ${media.type.toUpperCase()}\nDate: ${new Date(media.timestamp).toLocaleString()}\nLocation: ${media.location.latitude.toFixed(5)}, ${media.location.longitude.toFixed(5)}`,
      [{ text: 'OK' }]
    );
  };

  // Enhanced start tracking with confirmation
  const handleStartTracking = async () => {
    if (isTracking) {
      // console.log('Already tracking');
      return;
    }

    // if (!locationPermission) {
    //   const granted = await requestLocationPermission();
    //   if (!granted) {
    //     Alert.alert(
    //       'Permission Required',
    //       'Location permission is needed for live tracking.',
    //       [{ text: 'OK' }]
    //     );
    //     return;
    //   }
    // }

    await startLiveTracking();
  };

  // Enhanced stop tracking with confirmation
  const handleStopTracking = () => {
    if (trackedPoints.length === 0) {
      stopLiveTracking();
      return;
    }

    Alert.alert(
      'Stop Live Tracking',
      `Stop tracking? You have captured ${trackedPoints.length} points over ${trackingStats.duration} seconds.\n\nTotal distance: ${(totalDistance / 1000).toFixed(2)}km`,
      [
        { text: 'Continue Tracking', style: 'cancel' },
        {
          text: 'Stop Tracking',
          style: 'destructive',
          onPress: stopLiveTracking,
        },
      ]
    );
  };

  const handleNavigateToCaptureDeviation = () => {
    console.log("currentLocation",currentLocation)
    navigation.navigate('CaptureDeviation', {
      ringId: ring?.id,
      currentLocation: currentLocation, 
    });
  };

  // Complete ring and save all data
  const completeRing = async () => {
    if (isTracking) {
      Alert.alert(
        'Tracking Active',
        'Please stop live tracking before completing the ring.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      setIsLoading(true);

      const ringData = {
        ringId: ring?.id,
        ringName: ring?.name,
        completedAt: new Date().toISOString(),
        trackedPoints,
        capturedMedia,
        totalDistance,
        trackingDuration: trackingStats.duration,
        pointsCount: trackedPoints.length,
        startTime: trackingStats.startTime,
      };
      console.log("ringData",JSON.stringify(ringData));

      await AsyncStorage.setItem(`completed_ring_${ring?.id}`, JSON.stringify(ringData));

      // Clear temporary media storage
      await AsyncStorage.removeItem(`captured_media_${ring?.id}`);
      await AsyncStorage.removeItem(`deviation_media_${ring?.id}`);

      Alert.alert(
        'Ring Completed!',
        `Survey data saved successfully!\n\n• ${trackedPoints.length} tracking points\n• ${capturedMedia.length} media items\n• ${(totalDistance / 1000).toFixed(2)}km total distance\n• ${trackingStats.duration} seconds tracking time`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error completing ring:', error);
      Alert.alert('Error', 'Failed to complete ring. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!ring) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-gray-500 text-base">No ring data available.</Text>
      </View>
    );
  }

  if (loading || !initialRegion) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#000" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Map Header */}
      <View className="absolute flex-1 top-0 left-0 right-0 p-2 bg-white z-10">
        <CustomHeader
          title={block?.name || ring.name || 'Ring Details'}
          showBackButton={true}
          chipLabel={block?.status || ring.status || 'Pending'}
          chipColor="#10B981"
          chipPosition="right"
          headerStyle="minimal"
        />
        <MapHeader
          initialRegion={initialRegion}
          routes={[
            {
              id: ring.id,
              color: ring.color ?? '#3B82F6',
              coords: ring.coords ?? [],
            },
          ]}
          // capturedMedia={capturedMedia}
          liveTracking={{
            routeId: ring.id,
            isTracking,
            isFollowing,
            currentLocation,
            trackedPoints,
            onToggleFollow: toggleFollow,
            onStartTracking: handleStartTracking,
            onStopTracking: handleStopTracking,
            // onAddManualPoint: addManualPoint,
          }}
          // onMapPress={event => {
          //   if (isTracking) {
          //     Alert.alert(
          //       'Add Manual Point',
          //       'Add current map location as a tracking point?',
          //       [
          //         { text: 'Cancel', style: 'cancel' },
          //         {
          //           text: 'Add Point',
          //           onPress: () => addManualPoint(event.nativeEvent.coordinate),
          //         },
          //       ]
          //     );
          //   }
          // }}
          onMediaPress={handleMediaPress}
          controls={{
            showLiveTracking: true,
            showZoom: true,
            showFit: true,
            showReset: true,
            showCurrentLocation: true,
            position: 'top-right',
            showFullScreen: true,
          }}
        />
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: scrollViewHight }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Live Tracking Status */}
        {isTracking && (
          <View className="mx-4 mt-14 p-4 bg-green-50 border border-green-200 rounded-lg">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <View className="w-3 h-3 bg-red-500 rounded-full mr-2" />
                <Text className="text-green-800 font-semibold">LIVE TRACKING ACTIVE</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-green-600 text-sm mr-2">{trackingStats?.duration}s</Text>
                <TouchableOpacity onPress={handleStopTracking}>
                  <Icon name="stop-circle" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>

            <View className="flex-row justify-between mb-2">
              <View className="items-center">
                <Text className="text-green-700 font-bold text-lg">{trackedPoints.length}</Text>
                <Text className="text-green-600 text-xs">Points</Text>
              </View>

              <View className="items-center">
                <Text className="text-green-700 font-bold text-lg">
                  {(totalDistance / 1000).toFixed(2)}km
                </Text>
                <Text className="text-green-600 text-xs">Distance</Text>
              </View>

              <View className="items-center">
                <Text className="text-green-700 font-bold text-lg">
                  {currentLocation?.accuracy ? `±${currentLocation.accuracy.toFixed(0)}m` : 'N/A'}
                </Text>
                <Text className="text-green-600 text-xs">Accuracy</Text>
              </View>
            </View>

            {currentLocation && (
              <View className="mt-2 p-2 bg-green-100 rounded">
                <Text className="text-green-700 text-xs text-center font-mono">
                  Lat: {currentLocation.latitude.toFixed(6)}
                </Text>
                <Text className="text-green-700 text-xs text-center font-mono">
                  Lng: {currentLocation.longitude.toFixed(6)}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Captured Media Summary */}
        {capturedMedia.length > 0 && (
          <View className="mx-4 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-blue-800 font-semibold">Captured Media</Text>
              <Text className="text-blue-600 text-sm">{capturedMedia.length} items</Text>
            </View>
            <View className="flex-row justify-between">
              <View className="items-center">
                <View className="flex-row items-center">
                  <Icon name="camera" size={16} color="#3B82F6" />
                  <Text className="text-blue-700 font-bold ml-1">
                    {capturedMedia.filter(m => m.type === 'photo').length}
                  </Text>
                </View>
                <Text className="text-blue-600 text-xs">Photos</Text>
              </View>
              <View className="items-center">
                <View className="flex-row items-center">
                  <Icon name="videocam" size={16} color="#3B82F6" />
                  <Text className="text-blue-700 font-bold ml-1">
                    {capturedMedia.filter(m => m.type === 'video').length}
                  </Text>
                </View>
                <Text className="text-blue-600 text-xs">Videos</Text>
              </View>
              <TouchableOpacity className="items-center" onPress={handleNavigateToCaptureDeviation}>
                <View className="flex-row items-center">
                  <Icon name="add-circle" size={16} color="#3B82F6" />
                </View>
                <Text className="text-blue-600 text-xs">Add More</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Survey Summary Section */}
        <View className="px-4 mt-4 mb-2">
          <Text className="text-xl font-bold text-gray-900">Survey Summary</Text>
        </View>

        <DynamicCard
          variant="summary"
          data={{
            name: ring.name,
            status: ring.status,
            totalGPs: ring.totalGPs,
            totalDistance: ring.totalDistance,
            images: ring.images,
            videos: ring.videos,
            boq: ring.boq,
            gps: mergedGPS,
            distance: mergedDistance,
            startDate: ring.startDateTime,
            lastUpdated: ring.endDateTime,
          }}
        />

        {/* Live Tracking Controls */}
        <View className="px-4 mt-6 mb-2">
          <View className="flex-row justify-between items-center">
            <Text className="text-xl font-bold text-gray-900">Live Tracking</Text>
            {isTracking && (
              <Text className="text-sm text-green-600">Update: {updateInterval}ms</Text>
            )}
          </View>
        </View>

        <View className="px-4 mb-4">
          <TouchableOpacity
            className={`flex-row items-center justify-between p-4 border rounded-xl mb-3 ${
              isTracking ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
            }`}
            onPress={isTracking ? handleStopTracking : handleStartTracking}
            disabled={isLoading}
          >
            <View className="flex-row items-center">
              {isLoading ? (
                <ActivityIndicator size="small" color={isTracking ? '#EF4444' : '#10B981'} />
              ) : (
                <View
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    isTracking ? 'bg-red-100' : 'bg-green-100'
                  }`}
                >
                  <Icon
                    name={isTracking ? 'stop-circle-outline' : 'play-circle-outline'}
                    size={20}
                    color={isTracking ? '#EF4444' : '#10B981'}
                  />
                </View>
              )}
              <Text
                className={`ml-3 text-base font-medium ${
                  isTracking ? 'text-red-800' : 'text-green-800'
                }`}
              >
                {isTracking ? 'Stop Live Tracking' : 'Start Live Tracking'}
              </Text>
            </View>
            <View
              className={`w-3 h-3 rounded-full ${
                isTracking ? 'bg-red-500' : 'bg-gray-300'
              }`}
            />
          </TouchableOpacity>

          {isTracking && (
            <>
              {/* <TouchableOpacity
                className="flex-row items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-xl mb-3"
                onPress={captureCurrentLocation}
                disabled={isLoading}
              >
                <View className="flex-row items-center">
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#3B82F6" />
                  ) : (
                    <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                      <Icon name="location-outline" size={20} color="#3B82F6" />
                    </View>
                  )}
                  <Text className="ml-3 text-blue-800 text-base font-medium">
                    {isLoading ? 'Capturing Location...' : 'Capture Current Location'}
                  </Text>
                </View>
                <Icon name="add-circle-outline" size={20} color="#3B82F6" />
              </TouchableOpacity> */}

              <TouchableOpacity
                className={`flex-row items-center justify-between p-4 border rounded-xl mb-3 ${
                  isFollowing ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
                }`}
                onPress={toggleFollow}
              >
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                    <Icon
                      name={isFollowing ? 'lock-closed-outline' : 'lock-open-outline'}
                      size={20}
                      color="#3B82F6"
                    />
                  </View>
                  <Text className="ml-3 text-blue-800 text-base font-medium">
                    {isFollowing ? 'Following Location' : 'Enable Follow Mode'}
                  </Text>
                </View>
                <Icon
                  name={isFollowing ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color="#3B82F6"
                />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Survey Actions Section */}
        <View className="px-4 mt-6 mb-2">
          <Text className="text-xl font-bold text-gray-900">Survey Actions</Text>
        </View>

        <View className="px-4 mb-4">
          <TouchableOpacity
            className="flex-row items-center justify-between p-4 bg-white border border-gray-200 rounded-xl mb-3"
            onPress={handleNavigateToCaptureDeviation}
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
                <Icon name="camera-outline" size={20} color="#3B82F6" />
              </View>
              <View className="ml-3">
                <Text className="text-gray-800 text-base font-medium">Capture Deviation</Text>
                <Text className="text-gray-500 text-xs">Take photos/videos with location data</Text>
              </View>
            </View>
            <View className="flex-row items-center">
              {capturedMedia.length > 0 && (
                <View className="bg-blue-500 rounded-full w-6 h-6 items-center justify-center mr-2">
                  <Text className="text-white text-xs font-bold">{capturedMedia.length}</Text>
                </View>
              )}
              <Icon name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center justify-between p-4 bg-white border border-gray-200 rounded-xl mb-3"
            onPress={() => navigation.navigate('BOQ', { ringId: ring.id })}
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center">
                <Icon name="cube-outline" size={20} color="#8B5CF6" />
              </View>
              <View className="ml-3">
                <Text className="text-gray-800 text-base font-medium">Add BOQ Items</Text>
                <Text className="text-gray-500 text-xs">Bill of quantities and materials</Text>
              </View>
            </View>
            <Icon name="chevron-forward" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Complete Button */}
        <View className="px-4 mt-4">
          <CustomButton
            title={isLoading ? 'Processing...' : 'Complete Ring & Continue'}
            onPress={completeRing}
            disabled={isLoading || isTracking}
            buttonClassName="bg-black py-4 rounded-lg mb-4"
            textClassName="text-center text-base font-semibold text-white"
          />

          {(isLoading || isTracking) && (
            <Text className="text-center text-gray-500 text-sm mt-2">
              {isTracking ? 'Stop tracking first to complete ring' : 'Saving ring data...'}
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default RingDetailScreen;