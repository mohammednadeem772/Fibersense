import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { NavigationProps } from '../types';
import { RootState } from '../redux/store';
import { Camera } from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/Ionicons';
import { CustomHeader } from '../components/CustomHeader';
import { useLiveTrackingGPS } from '../components/GPSLChecker/hooks/useLiveTrackingGPS';
import { useCameraPermission } from '../hooks/useCameraPermission';
import { useMediaManagement, MediaItem } from '../hooks/useMediaManagement';
import { useVideoRecording } from '../hooks/useVideoRecording';
import { CameraPreview } from '../components/CameraPreview';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { MediaGrid } from '../components/MediaGrid';
import CustomButton from '../components/CustomButton';
import { useAlert } from '../components/AlertProvider';

const CaptureDeviationScreen: React.FC<NavigationProps> = ({
  navigation,
  route,
}) => {
  const { showAlert } = useAlert();
  const { ringId, currentLocation: initialLocation } = route.params || {};

  // Redux location (fallback)
  const reduxLocation = useSelector(
    (state: RootState) => state.location.currentLocation,
  );

  // ✅ Use GPS-aware tracking hook
  const {
    hasPermission: hasGPSPermission,
    isLocationEnabled,
    currentLocation: gpsCurrentLocation,
    isTracking,
    trackedPoints,
    totalDistance,
    trackingStats,
    status: gpsStatus,
    error: gpsError,
    requestPermission: requestGPSPermission,
    checkPermission: checkGPSPermission,
    checkLocationServices,
    openLocationSettings,
    startLiveTracking,
    stopLiveTracking,
    getCurrentLocation: getGPSCurrentLocation,
  } = useLiveTrackingGPS({
    routeId: ringId ? Number(ringId) : null,
    autoStart: false, // ✅ Don't auto-start
    updateInterval: 1000,
    distanceFilter: 2,
  });

  // Camera permissions
  const { hasCameraPermission, checkCameraPermission } = useCameraPermission();

  // Media management
  const {
    capturedMedia,
    isSaving,
    loadCapturedMedia,
    addMedia,
    removeMedia,
    clearAllMedia,
    saveDeviation,
  } = useMediaManagement(ringId);

  // Video recording
  const {
    isRecording,
    setIsRecording,
    startLocationTracking,
    stopLocationTracking,
    getVideoLocations,
  } = useVideoRecording();

  // Refs and state
  const cameraRef = useRef<Camera>(null);
  const [description, setDescription] = useState<string>('');
  const [showMediaPreview, setShowMediaPreview] = useState<boolean>(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [showCamera, setShowCamera] = useState<boolean>(true);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [showGPSWarning, setShowGPSWarning] = useState<boolean>(false);

  // ✅ Initialize GPS tracking (with proper delay and checks)
  useEffect(() => {
    let mounted = true;

    const initGPS = async () => {
      console.log('🚀 [CaptureDeviation] Starting GPS initialization...');
      
      try {
        // Wait a bit for the component to mount fully
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (!mounted) return;

        // Step 1: Check if we already have permission
        console.log('📍 [CaptureDeviation] Checking existing GPS permission...');
        const hasPermission = await checkGPSPermission();

        if (!mounted) return;

        if (!hasPermission) {
          console.log('⚠️ [CaptureDeviation] No GPS permission yet');
          setIsInitializing(false);
          setShowGPSWarning(true);
          return;
        }

        // Step 2: Check if location services are enabled (Android only)
        console.log('📍 [CaptureDeviation] Checking location services...');
        const servicesEnabled = await checkLocationServices();

        if (!mounted) return;

        if (!servicesEnabled) {
          console.log('⚠️ [CaptureDeviation] Location services disabled');
          setIsInitializing(false);
          setShowGPSWarning(true);
          return;
        }

        // Step 3: Start tracking
        console.log('📍 [CaptureDeviation] Starting live tracking...');
        const trackingStarted = await startLiveTracking();

        if (!mounted) return;

        if (trackingStarted) {
          console.log('✅ [CaptureDeviation] GPS initialized successfully');
          setShowGPSWarning(false);
        } else {
          console.log('⚠️ [CaptureDeviation] Failed to start tracking');
          setShowGPSWarning(true);
        }

        setIsInitializing(false);
      } catch (error) {
        console.error('❌ [CaptureDeviation] GPS init error:', error);
        if (mounted) {
          setIsInitializing(false);
          setShowGPSWarning(true);
        }
      }
    };

    initGPS();

    return () => {
      mounted = false;
      console.log('🛑 [CaptureDeviation] Cleanup: stopping tracking');
      stopLiveTracking();
      stopLocationTracking();
    };
  }, []); // ✅ Only run once on mount

  // ✅ Monitor GPS status changes
  useEffect(() => {
    console.log('📊 [CaptureDeviation] GPS Status:', {
      status: gpsStatus,
      hasPermission: hasGPSPermission,
      isLocationEnabled,
      isTracking,
      hasLocation: !!gpsCurrentLocation,
      error: gpsError,
    });

    // Show warning if there's a real issue
    if (!isInitializing) {
      const hasIssue = 
        gpsStatus === 'denied' || 
        gpsStatus === 'disabled' || 
        (!hasGPSPermission || !isLocationEnabled);
      
      setShowGPSWarning(hasIssue);
    }
  }, [gpsStatus, hasGPSPermission, isLocationEnabled, isTracking, gpsCurrentLocation, gpsError, isInitializing]);

  // ✅ Get current location with proper fallback chain
  const getCurrentLocation = useCallback((): {
    latitude: number;
    longitude: number;
  } => {
    // Priority: GPS tracking > initial location > Redux > default
    const location = 
      gpsCurrentLocation ||
      initialLocation ||
      reduxLocation || 
      { latitude: 0, longitude: 0 };

    console.log('📍 [CaptureDeviation] Getting location:', {
      source: gpsCurrentLocation ? 'GPS' : initialLocation ? 'Initial' : reduxLocation ? 'Redux' : 'Default',
      location,
    });

    return location;
  }, [gpsCurrentLocation, initialLocation, reduxLocation]);

  // Initialize camera and media
  useEffect(() => {
    const initialize = async () => {
      await checkCameraPermission();
      await loadCapturedMedia();
    };

    initialize();
  }, []);

  // ✅ Handle manual GPS enable
  const handleEnableGPS = useCallback(async () => {
    console.log('🔧 [CaptureDeviation] User attempting to enable GPS...');
    
    if (!hasGPSPermission) {
      console.log('📍 Requesting GPS permission...');
      const granted = await requestGPSPermission();
      
      if (!granted) {
        console.log('❌ Permission denied by user');
        return;
      }
    }

    if (!isLocationEnabled) {
      console.log('📍 Opening location settings...');
      await openLocationSettings();
      
      // After user returns, re-check
      setTimeout(async () => {
        const servicesEnabled = await checkLocationServices();
        if (servicesEnabled) {
          await startLiveTracking();
        }
      }, 1000);
      return;
    }

    // If we have permission and services, just start tracking
    if (!isTracking) {
      console.log('📍 Starting tracking...');
      await startLiveTracking();
    }
  }, [hasGPSPermission, isLocationEnabled, isTracking, requestGPSPermission, openLocationSettings, checkLocationServices, startLiveTracking]);

  // ✅ Camera functions with GPS validation
  const handleTakePhoto = async (): Promise<void> => {
    if (!cameraRef.current || isRecording) {
      showAlert('Error', 'Camera not ready or currently recording');
      return;
    }

    // ✅ Validate GPS is ready (but don't block if we have a location)
    const currentLoc = getCurrentLocation();
    const hasValidLocation = currentLoc.latitude !== 0 || currentLoc.longitude !== 0;

    if (!hasValidLocation) {
      showAlert(
        'Location Required',
        'Unable to get location. Please ensure GPS is enabled and try again.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Enable GPS', onPress: handleEnableGPS },
        ]
      );
      return;
    }

    try {
      setIsCapturing(true);

      // Try to get fresh GPS position (but use current if it fails)
      let photoLocation = currentLoc;
      try {
        const freshLocation = await getGPSCurrentLocation();
        if (freshLocation) {
          photoLocation = freshLocation;
        }
      } catch (err) {
        console.log('⚠️ Using current location (fresh location failed)');
      }

      const photo = await cameraRef.current.takePhoto({
        flash: 'on',
        quality: 0.8,
        enableShutterSound: true,
      });

      const newMedia: MediaItem = {
        uri: `file://${photo.path}`,
        type: 'photo',
        timestamp: Date.now(),
        location: {
          latitude: photoLocation.latitude,
          longitude: photoLocation.longitude,
        },
        title: description || `Photo ${capturedMedia.length + 1}`,
      };

      await addMedia(newMedia);

      showAlert(
        'Success',
        `Photo captured!\nLocation: ${photoLocation.latitude.toFixed(
          6,
        )}, ${photoLocation.longitude.toFixed(6)}${
          (photoLocation as any).accuracy 
            ? `\nAccuracy: ±${(photoLocation as any).accuracy.toFixed(1)}m` 
            : ''
        }`,
      );
    } catch (error) {
      console.error('❌ Error taking photo:', error);
      showAlert('Error', 'Failed to capture photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleStartRecording = async (): Promise<void> => {
    if (!cameraRef.current) {
      showAlert('Error', 'Camera not ready');
      return;
    }

    // ✅ Validate GPS
    const currentLoc = getCurrentLocation();
    const hasValidLocation = currentLoc.latitude !== 0 || currentLoc.longitude !== 0;

    if (!hasValidLocation) {
      showAlert(
        'Location Required',
        'Unable to get location. Please ensure GPS is enabled and try again.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Enable GPS', onPress: handleEnableGPS },
        ]
      );
      return;
    }

    try {
      setIsCapturing(true);

      // Get fresh GPS position
      let startPosition = currentLoc;
      try {
        const freshLocation = await getGPSCurrentLocation();
        if (freshLocation) {
          startPosition = freshLocation;
        }
      } catch (err) {
        console.log('⚠️ Using current location for video');
      }

      setIsRecording(true);
      startLocationTracking(getCurrentLocation);

      await cameraRef.current.startRecording({
        flash: 'off',
        onRecordingFinished: async video => {
          stopLocationTracking();

          const videoLocations = getVideoLocations();
          const newMedia: MediaItem = {
            uri: `file://${video.path}`,
            type: 'video',
            timestamp: Date.now(),
            location: {
              latitude: startPosition.latitude,
              longitude: startPosition.longitude,
            },
            title: description || `Video ${capturedMedia.length + 1}`,
            videoLocations,
          };

          await addMedia(newMedia);
          setIsRecording(false);
          setIsCapturing(false);

          const duration =
            videoLocations.length > 0
              ? Math.round(
                  (videoLocations[videoLocations.length - 1].timestamp -
                    videoLocations[0].timestamp) /
                    1000,
                )
              : 0;

          showAlert(
            'Success',
            `Video recorded!\nDuration: ${duration}s\nLocations tracked: ${videoLocations.length}`,
          );
        },
        onRecordingError: error => {
          console.error('❌ Recording error:', error);
          stopLocationTracking();
          setIsRecording(false);
          setIsCapturing(false);
          showAlert('Error', 'Failed to record video. Please try again.');
        },
      });
    } catch (error) {
      console.error('❌ Error starting recording:', error);
      stopLocationTracking();
      setIsRecording(false);
      setIsCapturing(false);
      showAlert('Error', 'Failed to start recording. Please try again.');
    }
  };

  const handleStopRecording = async (): Promise<void> => {
    if (!cameraRef.current) return;

    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.error('❌ Error stopping recording:', error);
      setIsRecording(false);
      setIsCapturing(false);
    }
  };

  // Media management
  const handleViewMedia = (media: MediaItem): void => {
    setSelectedMedia(media);
    setShowMediaPreview(true);
  };

  const handleDeleteMedia = async (media: MediaItem): Promise<void> => {
    showAlert('Delete Media', 'Are you sure you want to delete this media?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeMedia(media);
          setShowMediaPreview(false);
          setSelectedMedia(null);
        },
      },
    ]);
  };

  // Navigation
  const handleAddBOQ = (): void => {
    navigation.navigate('BOQ', { ringId });
  };

  const handleCancel = (): void => {
    if (capturedMedia.length > 0 || description.trim()) {
      showAlert(
        'Discard Changes',
        'You have unsaved media and description. Are you sure you want to discard?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => {
              stopLiveTracking();
              navigation.goBack();
            },
          },
        ],
      );
    } else {
      stopLiveTracking();
      navigation.goBack();
    }
  };

  const handleSaveDeviation = async (): Promise<void> => {
    navigation.goBack();
    // if (!description.trim()) {
    //   showAlert(
    //     'Description Required',
    //     'Please provide a deviation description before saving.',
    //   );
    //   return;
    // }

    // if (capturedMedia.length === 0) {
    //   showAlert(
    //     'Media Required',
    //     'Please capture at least one photo or video before saving.',
    //   );
    //   return;
    // }

    // const currentLoc = getCurrentLocation();
    
    // if (currentLoc.latitude === 0 && currentLoc.longitude === 0) {
    //   showAlert(
    //     'Location Required',
    //     'Valid location data is required to save deviation. Please ensure GPS is enabled and has acquired your location.',
    //     [
    //       { text: 'Cancel', style: 'cancel' },
    //       { text: 'Enable GPS', onPress: handleEnableGPS },
    //     ]
    //   );
    //   return;
    // }

    // try {
    //   const deviationData = await saveDeviation(description, currentLoc);

    //   showAlert(
    //     'Deviation Saved!',
    //     `Deviation captured successfully!\n\n• ${
    //       capturedMedia.length
    //     } media items\n• Location: ${currentLoc.latitude.toFixed(
    //       6,
    //     )}, ${currentLoc.longitude.toFixed(
    //       6,
    //     )}\n• Description: ${description.trim()}`,
    //     [
    //       {
    //         text: 'OK',
    //         onPress: () => {
    //           setDescription('');
    //           clearAllMedia();
    //           stopLiveTracking();
    //           navigation.goBack();
    //         },
    //       },
    //     ],
    //   );
    // } catch (error) {
    //   console.error('❌ Error saving deviation:', error);
    //   showAlert('Error', 'Failed to save deviation. Please try again.');
    // }
  };

  const currentLoc = getCurrentLocation();
  const hasValidLocation = currentLoc.latitude !== 0 || currentLoc.longitude !== 0;
  
  // ✅ GPS is ready if we have permission, services enabled, and a valid location
  const isGPSReady = hasGPSPermission && isLocationEnabled && hasValidLocation;

  return (
    <ScrollView
      className="flex-1 bg-white"
      showsVerticalScrollIndicator={false}
    >
      <MediaPreviewModal
        visible={showMediaPreview}
        media={selectedMedia}
        onClose={() => setShowMediaPreview(false)}
        onDelete={handleDeleteMedia}
      />

      <CustomHeader
        title="Capture Deviation"
        showBackButton={true}
        chipLabel="Cancel"
        chipColor="#dc2626"
        chipPosition="right"
        onChipPress={handleCancel}
        headerStyle="minimal"
      />

      <View className="px-6 pb-6">
        {/* GPS Initialization Loading */}
        {isInitializing && (
          <View className="mt-6 mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color="#3b82f6" />
              <Text className="text-blue-800 font-semibold ml-3">
                Initializing GPS...
              </Text>
            </View>
          </View>
        )}

        {/* GPS Status Warning */}
        {!isInitializing && showGPSWarning && (
          <View className="mt-6 mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
            <View className="flex-row items-center mb-2">
              <Icon name="warning-outline" size={20} color="#f59e0b" />
              <Text className="text-amber-800 font-bold ml-2">
                {!hasGPSPermission 
                  ? 'GPS Permission Required' 
                  : !isLocationEnabled 
                  ? 'Location Services Disabled'
                  : 'GPS Not Ready'}
              </Text>
            </View>
            <Text className="text-amber-700 text-sm mb-3">
              {!hasGPSPermission
                ? 'Location permission is required to capture deviations with accurate location data.'
                : !isLocationEnabled
                ? 'Location services are disabled on your device. Please enable them to continue.'
                : 'Unable to acquire GPS location. Please ensure you have a clear view of the sky.'}
            </Text>
            <TouchableOpacity
              className="bg-amber-500 rounded-lg py-3 items-center"
              onPress={handleEnableGPS}
            >
              <Text className="text-white font-semibold">
                {!hasGPSPermission 
                  ? 'Grant Permission' 
                  : !isLocationEnabled 
                  ? 'Enable Location' 
                  : 'Retry GPS'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Camera Preview */}
        <View
          className="mt-6 mb-6 rounded-2xl overflow-hidden bg-black"
          style={{ height: 360 }}
        >
          <CameraPreview
            cameraRef={cameraRef}
            isActive={showCamera}
            isRecording={isRecording}
            isCapturing={isCapturing}
            isLiveTracking={isTracking}
            currentLocation={currentLoc}
            onRetryCamera={checkCameraPermission}
            hasPermission={hasCameraPermission}
          />
        </View>

        {/* Location Display */}
        <LocationDisplay
          location={currentLoc}
          isLiveTracking={isTracking}
          isGPSReady={isGPSReady}
          accuracy={gpsCurrentLocation?.accuracy}
        />

        {/* Description Input */}
        <DescriptionInput
          description={description}
          onChangeText={setDescription}
        />

        {/* Capture Buttons */}
        <CaptureButtons
          onTakePhoto={handleTakePhoto}
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
          onAddBOQ={handleAddBOQ}
          isRecording={isRecording}
          isCapturing={isCapturing}
          hasCameraPermission={hasCameraPermission}
          hasValidLocation={hasValidLocation}
        />

        {/* Media Grid */}
        <MediaGrid
          media={capturedMedia}
          onMediaPress={handleViewMedia}
          onClearAll={clearAllMedia}
        />

        {/* Save Button */}
        <SaveButton
          onSave={handleSaveDeviation}
          isDisabled={
            !description.trim() || 
            capturedMedia.length === 0 || 
            isSaving ||
            !hasValidLocation
          }
          isLoading={isSaving}
        />

        {/* Requirements Info */}
        <RequirementsInfo
          hasDescription={!!description.trim()}
          hasMedia={capturedMedia.length > 0}
          hasValidLocation={hasValidLocation}
        />

        {/* Tracking Stats */}
        {isTracking && trackedPoints.length > 0 && (
          <TrackingStats
            pointsCount={trackedPoints.length}
            duration={trackingStats.duration}
            totalDistance={totalDistance}
          />
        )}

        {/* Debug Info */}
        {__DEV__ && (
          <DebugInfo
            ringId={ringId}
            gpsStatus={gpsStatus}
            isLiveTracking={isTracking}
            hasCameraPermission={hasCameraPermission}
            hasGPSPermission={hasGPSPermission}
            isLocationEnabled={isLocationEnabled}
            mediaCount={capturedMedia.length}
            location={currentLoc}
            accuracy={gpsCurrentLocation?.accuracy}
            isInitializing={isInitializing}
            showGPSWarning={showGPSWarning}
          />
        )}
      </View>
    </ScrollView>
  );
};

// Sub-components
const LocationDisplay: React.FC<{
  location: { latitude: number; longitude: number };
  isLiveTracking: boolean;
  isGPSReady: boolean;
  accuracy?: number;
}> = ({ location, isLiveTracking, isGPSReady, accuracy }) => {
  const hasValidLocation = location.latitude !== 0 || location.longitude !== 0;

  return (
    <View className="mb-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
      <View className="flex-row items-center mb-3">
        <Icon
          name="location-sharp"
          size={20}
          color={isGPSReady ? '#10B981' : '#f59e0b'}
        />
        <Text className="text-lg font-bold text-black ml-2">
          {isLiveTracking ? 'Live Location Tracking' : 'Current Location'}
        </Text>
      </View>
      <View className="flex-row justify-between mb-2">
        <View className="flex-1 mr-4">
          <Text className="text-gray-600 text-sm mb-1">Latitude</Text>
          <Text className="text-black text-base font-mono">
            {location.latitude.toFixed(6)}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-gray-600 text-sm mb-1">Longitude</Text>
          <Text className="text-black text-base font-mono">
            {location.longitude.toFixed(6)}
          </Text>
        </View>
      </View>
      {accuracy && (
        <View className="mb-2">
          <Text className="text-gray-600 text-sm mb-1">Accuracy</Text>
          <Text className="text-black text-base font-mono">
            ±{accuracy.toFixed(1)}m
          </Text>
        </View>
      )}
      {isLiveTracking && isGPSReady && hasValidLocation ? (
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-green-500 rounded-full mr-2" />
            <Text className="text-green-600 text-sm">Live tracking active</Text>
          </View>
          <Text className="text-gray-500 text-xs">1s updates</Text>
        </View>
      ) : !hasValidLocation ? (
        <View className="flex-row items-center">
          <View className="w-2 h-2 bg-red-500 rounded-full mr-2" />
          <Text className="text-red-600 text-sm">
            Acquiring GPS signal...
          </Text>
        </View>
      ) : (
        <View className="flex-row items-center">
          <View className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
          <Text className="text-yellow-600 text-sm">
            Using last known location
          </Text>
        </View>
      )}
    </View>
  );
};

const DescriptionInput: React.FC<{
  description: string;
  onChangeText: (text: string) => void;
}> = ({ description, onChangeText }) => (
  <View className="mb-6">
    <View className="flex-row justify-between items-center mb-3">
      <Text className="text-lg font-bold text-black">
        Deviation Description
      </Text>
      <Text className="text-gray-500 text-sm">{description.length}/500</Text>
    </View>
    <TextInput
      className="bg-gray-50 rounded-lg p-4 text-black text-base min-h-[100px] border border-gray-300"
      placeholder="Describe the deviation reason (e.g., road blocked, construction, terrain obstacle)..."
      placeholderTextColor="#9CA3AF"
      value={description}
      onChangeText={text => onChangeText(text.slice(0, 500))}
      multiline
      textAlignVertical="top"
      maxLength={500}
    />
  </View>
);

const CaptureButtons: React.FC<{
  onTakePhoto: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onAddBOQ: () => void;
  isRecording: boolean;
  isCapturing: boolean;
  hasCameraPermission: boolean;
  hasValidLocation: boolean;
}> = ({
  onTakePhoto,
  onStartRecording,
  onStopRecording,
  onAddBOQ,
  isRecording,
  isCapturing,
  hasCameraPermission,
  hasValidLocation,
}) => {
  const isDisabled = !hasCameraPermission || !hasValidLocation;

  return (
    <View className="mb-6">
      <Text className="text-lg font-bold text-black mb-3">Capture Media</Text>
      <View className="flex-row justify-between mb-3">
        <TouchableOpacity
          className={`flex-1 rounded-lg py-4 items-center mr-2 ${
            isDisabled || isRecording
              ? 'bg-gray-300'
              : 'bg-black'
          }`}
          onPress={onTakePhoto}
          disabled={isDisabled || isRecording || isCapturing}
        >
          <View className="flex-row items-center">
            {isCapturing && !isRecording ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Icon
                name="camera"
                size={20}
                color={isDisabled || isRecording ? '#9CA3AF' : 'white'}
              />
            )}
            <Text
              className={`text-base font-semibold ml-2 ${
                isDisabled || isRecording ? 'text-gray-500' : 'text-white'
              }`}
            >
              {isCapturing && !isRecording ? 'Capturing...' : 'Take Photo'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 rounded-lg py-4 items-center ml-2 ${
            isDisabled
              ? 'bg-gray-300'
              : isRecording
              ? 'bg-red-600'
              : 'bg-white border-2 border-gray-300'
          }`}
          onPress={isRecording ? onStopRecording : onStartRecording}
          disabled={isDisabled || (isCapturing && !isRecording)}
        >
          <View className="flex-row items-center">
            {isRecording ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Icon
                name={isRecording ? 'stop-circle' : 'videocam'}
                size={20}
                color={
                  isDisabled
                    ? '#9CA3AF'
                    : isRecording
                    ? 'white'
                    : 'black'
                }
              />
            )}
            <Text
              className={`text-base font-semibold ml-2 ${
                isDisabled
                  ? 'text-gray-500'
                  : isRecording
                  ? 'text-white'
                  : 'text-black'
              }`}
            >
              {isRecording ? 'Stop...' : 'Record Video'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        className="bg-white border-2 border-gray-300 rounded-lg py-4 items-center flex-row justify-center"
        onPress={onAddBOQ}
      >
        <Icon name="cube-outline" size={20} color="black" />
        <Text className="text-black text-base font-semibold ml-2">
          Add BOQ Items
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const SaveButton: React.FC<{
  onSave: () => void;
  isDisabled: boolean;
  isLoading: boolean;
}> = ({ onSave, isDisabled, isLoading }) => {
  return (
    <CustomButton
      title={isLoading ? 'Saving Deviation...' : 'Save Deviation'}
      onPress={onSave}
      disabled={isDisabled}
      loading={isLoading}
      buttonClassName={`rounded-lg py-4 items-center flex-row justify-center ${
        isDisabled ? 'bg-gray-300' : 'bg-black'
      }`}
      textClassName={`text-base font-semibold ml-2 ${
        isDisabled ? 'text-gray-500' : 'text-white'
      }`}
    />
  );
};


const RequirementsInfo: React.FC<{
  hasDescription: boolean;
  hasMedia: boolean;
  hasValidLocation: boolean;
}> = ({ hasDescription, hasMedia, hasValidLocation }) => {
  if (hasDescription && hasMedia && hasValidLocation) return null;

  return (
    <View className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
      <Text className="text-yellow-800 font-medium mb-1">Requirements</Text>
      {!hasValidLocation && (
        <View className="flex-row items-center mb-1">
          <Icon name="alert-circle" size={14} color="#D97706" />
          <Text className="text-yellow-700 text-sm ml-1">
            Valid GPS location is required
          </Text>
        </View>
      )}
      {!hasDescription && (
        <View className="flex-row items-center mb-1">
          <Icon name="alert-circle" size={14} color="#D97706" />
          <Text className="text-yellow-700 text-sm ml-1">
            Deviation description is required
          </Text>
        </View>
      )}
      {!hasMedia && (
        <View className="flex-row items-center">
          <Icon name="alert-circle" size={14} color="#D97706" />
          <Text className="text-yellow-700 text-sm ml-1">
            At least one photo or video is required
          </Text>
        </View>
      )}
    </View>
  );
};

const TrackingStats: React.FC<{
  pointsCount: number;
  duration: number;
  totalDistance: number;
}> = ({ pointsCount, duration, totalDistance }) => (
  <View className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
    <Text className="text-blue-800 font-medium mb-2">Tracking Statistics</Text>
    <View className="flex-row justify-between">
      <View>
        <Text className="text-blue-700 text-xs">Points</Text>
        <Text className="text-blue-900 font-bold">{pointsCount}</Text>
      </View>
      <View>
        <Text className="text-blue-700 text-xs">Duration</Text>
        <Text className="text-blue-900 font-bold">{duration}s</Text>
      </View>
      <View>
        <Text className="text-blue-700 text-xs">Distance</Text>
        <Text className="text-blue-900 font-bold">
          {(totalDistance / 1000).toFixed(2)}km
        </Text>
      </View>
    </View>
  </View>
);

const DebugInfo: React.FC<{
  ringId?: string;
  gpsStatus: string;
  isLiveTracking: boolean;
  hasCameraPermission: boolean;
  hasGPSPermission: boolean;
  isLocationEnabled: boolean;
  mediaCount: number;
  location: { latitude: number; longitude: number };
  accuracy?: number;
  isInitializing: boolean;
  showGPSWarning: boolean;
}> = ({
  ringId,
  gpsStatus,
  isLiveTracking,
  hasCameraPermission,
  hasGPSPermission,
  isLocationEnabled,
  mediaCount,
  location,
  accuracy,
  isInitializing,
  showGPSWarning,
}) => (
  <View className="mt-4 p-3 bg-gray-100 rounded-lg border border-gray-300">
    <Text className="text-gray-800 text-sm font-medium mb-1">Debug Info</Text>
    <Text className="text-gray-700 text-xs">Ring ID: {ringId || 'None'}</Text>
    <Text className="text-gray-700 text-xs">GPS Status: {gpsStatus}</Text>
    <Text className="text-gray-700 text-xs">
      Live Tracking: {isLiveTracking ? 'Active' : 'Inactive'}
    </Text>
    <Text className="text-gray-700 text-xs">
      Camera Permission: {hasCameraPermission ? 'Granted' : 'Denied'}
    </Text>
    <Text className="text-gray-700 text-xs">
      GPS Permission: {hasGPSPermission ? 'Granted' : 'Denied'}
    </Text>
    <Text className="text-gray-700 text-xs">
      Location Enabled: {isLocationEnabled ? 'Yes' : 'No'}
    </Text>
    <Text className="text-gray-700 text-xs">
      Initializing: {isInitializing ? 'Yes' : 'No'}
    </Text>
    <Text className="text-gray-700 text-xs">
      Show Warning: {showGPSWarning ? 'Yes' : 'No'}
    </Text>
    <Text className="text-gray-700 text-xs">Media Count: {mediaCount}</Text>
    <Text className="text-gray-700 text-xs">
      Location: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
    </Text>
    {accuracy && (
      <Text className="text-gray-700 text-xs">
        Accuracy: ±{accuracy.toFixed(1)}m
      </Text>
    )}
  </View>
);

export default CaptureDeviationScreen;