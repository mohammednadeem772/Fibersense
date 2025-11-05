import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { NavigationProps } from '../types';
import { RootState } from '../store/store';
import { Camera } from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/Ionicons';
import { CustomHeader } from '../components/CustomHeader';
import { useLiveTracking } from '../hooks/useLiveTracking';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { useCameraPermission } from '../hooks/useCameraPermission';
import { useMediaManagement, MediaItem } from '../hooks/useMediaManagement';
import { useVideoRecording } from '../hooks/useVideoRecording';
import { CameraPreview } from '../components/CameraPreview';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { MediaGrid } from '../components/MediaGrid';

const CaptureDeviationScreen: React.FC<NavigationProps> = ({
  navigation,
  route,
}) => {
  const { ringId, currentLocation: initialLocation } = route.params || {};

  // Hooks
  const { isReady: isLocationReady, location: liveLocationData } =
    useLiveLocation();
  const reduxLocation = useSelector(
    (state: RootState) => state.location.currentLocation,
  );

  const { hasCameraPermission, checkCameraPermission } = useCameraPermission();
  useEffect(() => {
    if (isLocationReady && liveLocationData) {
      console.log(
        'isLocationReady',
        isLocationReady,
        'liveLocationData',
        liveLocationData,
        'reduxLocation',
        reduxLocation,
      );
    }
  }, [isLocationReady, liveLocationData, reduxLocation]);

  const {
    capturedMedia,
    isSaving,
    loadCapturedMedia,
    addMedia,
    removeMedia,
    clearAllMedia,
    saveDeviation,
  } = useMediaManagement(ringId);

  const {
    isRecording,
    setIsRecording,
    startLocationTracking,
    stopLocationTracking,
    getVideoLocations,
  } = useVideoRecording();

  const {
    currentLocation: liveLocation,
    getCurrentPosition,
    isTracking: isLiveTracking,
    startLiveTracking,
    stopLiveTracking,
  } = useLiveTracking({
    routeId: `${ringId || 'unknown'}`,
    autoStart: false,
    updateInterval: 5000,
    enableHighAccuracy: true,
    distanceFilter: 3,
  });

  // Refs and state
  const cameraRef = useRef<Camera>(null);
  const [description, setDescription] = useState<string>('');
  const [showMediaPreview, setShowMediaPreview] = useState<boolean>(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [showCamera, setShowCamera] = useState<boolean>(true);

  useEffect(() => {
    const initTracking = async () => {
      try {
        console.log('🚀 Starting deviation tracking...');
        const success = await startLiveTracking();
        console.log("success",success)

        if (!success) {
          // Show alert in component, not in hook
          Alert.alert(
            'Location Unavailable',
            'Cannot start tracking. Please ensure location services are enabled.',
          );
        }
      } catch (error) {
        console.error('Failed to start deviation tracking:', error);
      }
    };

    setTimeout(initTracking, 1000);
  }, [startLiveTracking]);

  // Get current location
  const getCurrentLocation = useCallback((): {
    latitude: number;
    longitude: number;
  } => {
    console.log("liveLocation",liveLocation,"initialLocation",initialLocation,"reduxLocation",reduxLocation)
    return (
      liveLocation ||
      initialLocation ||
      reduxLocation || { latitude: 0, longitude: 0 }
    );
  }, [liveLocation, initialLocation, reduxLocation]);

  // Effects
  useEffect(() => {
    const initialize = async () => {
      await checkCameraPermission();
      await loadCapturedMedia();
      await startLiveTracking();
    };

    initialize();

    return () => {
      stopLiveTracking();
      stopLocationTracking();
    };
  }, []);

  // Camera functions
  const handleTakePhoto = async (): Promise<void> => {
    if (!cameraRef.current || isRecording) {
      Alert.alert('Error', 'Camera not ready or currently recording');
      return;
    }

    try {
      setIsCapturing(true);
      const currentPosition = await getCurrentPosition();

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
          latitude: currentPosition.latitude,
          longitude: currentPosition.longitude,
        },
        title: description || `Photo ${capturedMedia.length + 1}`,
      };

      await addMedia(newMedia);

      Alert.alert(
        'Success',
        `Photo captured!\nLocation: ${currentPosition.latitude.toFixed(
          5,
        )}, ${currentPosition.longitude.toFixed(5)}`,
      );
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleStartRecording = async (): Promise<void> => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Camera not ready');
      return;
    }

    try {
      setIsCapturing(true);
      const startPosition = await getCurrentPosition();

      setIsRecording(true);
      startLocationTracking(getCurrentPosition);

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

          Alert.alert(
            'Success',
            `Video recorded!\nDuration: ${Math.round(
              (videoLocations[videoLocations.length - 1].timestamp -
                videoLocations[0].timestamp) /
                1000,
            )}s\nLocations tracked: ${videoLocations.length}`,
          );
        },
        onRecordingError: error => {
          console.error('Recording error:', error);
          stopLocationTracking();
          setIsRecording(false);
          setIsCapturing(false);
          Alert.alert('Error', 'Failed to record video. Please try again.');
        },
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      stopLocationTracking();
      setIsRecording(false);
      setIsCapturing(false);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
    }
  };

  const handleStopRecording = async (): Promise<void> => {
    if (!cameraRef.current) return;

    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.error('Error stopping recording:', error);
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
    Alert.alert('Delete Media', 'Are you sure you want to delete this media?', [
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
      Alert.alert(
        'Discard Changes',
        'You have unsaved media and description. Are you sure you want to discard?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } else {
      navigation.goBack();
    }
  };

  const handleSaveDeviation = async (): Promise<void> => {
    if (!description.trim()) {
      Alert.alert(
        'Description Required',
        'Please provide a deviation description before saving.',
      );
      return;
    }

    if (capturedMedia.length === 0) {
      Alert.alert(
        'Media Required',
        'Please capture at least one photo or video before saving.',
      );
      return;
    }

    try {
      const currentLoc = getCurrentLocation();
      const deviationData = await saveDeviation(description, currentLoc);

      Alert.alert(
        'Deviation Saved!',
        `Deviation captured successfully!\n\n• ${
          capturedMedia.length
        } media items\n• Location: ${currentLoc.latitude.toFixed(
          5,
        )}, ${currentLoc.longitude.toFixed(
          5,
        )}\n• Description: ${description.trim()}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setDescription('');
              clearAllMedia();
              navigation.goBack();
            },
          },
        ],
      );
    } catch (error) {
      console.error('Error saving deviation:', error);
      Alert.alert('Error', 'Failed to save deviation. Please try again.');
    }
  };

  const currentLoc = getCurrentLocation();
  console.log("currentLoc",currentLoc)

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
            isLiveTracking={isLiveTracking}
            currentLocation={currentLoc}
            onRetryCamera={checkCameraPermission}
            hasPermission={hasCameraPermission}
          />
        </View>

        {/* Location Display */}
        <LocationDisplay
          location={currentLoc}
          isLiveTracking={isLiveTracking}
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
            !description.trim() || capturedMedia.length === 0 || isSaving
          }
          isLoading={isSaving}
        />

        {/* Requirements Info */}
        <RequirementsInfo
          hasDescription={!!description.trim()}
          hasMedia={capturedMedia.length > 0}
        />

        {/* Debug Info */}
        {__DEV__ && (
          <DebugInfo
            ringId={ringId}
            isLiveTracking={isLiveTracking}
            hasCameraPermission={hasCameraPermission}
            mediaCount={capturedMedia.length}
            location={currentLoc}
          />
        )}
      </View>
    </ScrollView>
  );
};

// Additional small components for better organization
const LocationDisplay: React.FC<{
  location: { latitude: number; longitude: number };
  isLiveTracking: boolean;
}> = ({ location, isLiveTracking }) => (
  <View className="mb-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
    <View className="flex-row items-center mb-3">
      <Icon name="location-sharp" size={20} color="#10B981" />
      <Text className="text-lg font-bold text-black ml-2">
        {isLiveTracking ? 'Live Location Tracking' : 'Current Location'}
      </Text>
    </View>
    <View className="flex-row justify-between mb-2">
      <View className="flex-1 mr-4">
        <Text className="text-gray-600 text-sm mb-1">Latitude</Text>
        <Text className="text-black text-base font-mono">
          {location.latitude.toFixed(5)}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-gray-600 text-sm mb-1">Longitude</Text>
        <Text className="text-black text-base font-mono">
          {location.longitude.toFixed(5)}
        </Text>
      </View>
    </View>
    {isLiveTracking ? (
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="w-2 h-2 bg-green-500 rounded-full mr-2" />
          <Text className="text-green-600 text-sm">Live tracking active</Text>
        </View>
        <Text className="text-gray-500 text-xs">1s updates</Text>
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
}> = ({
  onTakePhoto,
  onStartRecording,
  onStopRecording,
  onAddBOQ,
  isRecording,
  isCapturing,
  hasCameraPermission,
}) => (
  <View className="mb-6">
    <Text className="text-lg font-bold text-black mb-3">Capture Media</Text>
    <View className="flex-row justify-between mb-3">
      <TouchableOpacity
        className="flex-1 bg-black rounded-lg py-4 items-center mr-2"
        onPress={onTakePhoto}
        disabled={isRecording || !hasCameraPermission || isCapturing}
      >
        <View className="flex-row items-center">
          {isCapturing && !isRecording ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Icon name="camera" size={20} color="white" />
          )}
          <Text className="text-white text-base font-semibold ml-2">
            {isCapturing && !isRecording ? 'Capturing...' : 'Take Photo'}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        className={`flex-1 rounded-lg py-4 items-center ml-2 ${
          isRecording ? 'bg-red-600' : 'bg-white border-2 border-gray-300'
        }`}
        onPress={isRecording ? onStopRecording : onStartRecording}
        disabled={!hasCameraPermission || (isCapturing && !isRecording)}
      >
        <View className="flex-row items-center">
          {isRecording ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Icon
              name={isRecording ? 'stop-circle' : 'videocam'}
              size={20}
              color={isRecording ? 'white' : 'black'}
            />
          )}
          <Text
            className={`text-base font-semibold ml-2 ${
              isRecording ? 'text-white' : 'text-black'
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

const SaveButton: React.FC<{
  onSave: () => void;
  isDisabled: boolean;
  isLoading: boolean;
}> = ({ onSave, isDisabled, isLoading }) => (
  <TouchableOpacity
    className={`rounded-lg py-4 items-center ${
      isDisabled ? 'bg-gray-300' : 'bg-purple-600'
    }`}
    onPress={onSave}
    disabled={isDisabled}
  >
    <View className="flex-row items-center">
      {isLoading ? (
        <ActivityIndicator size="small" color="#9CA3AF" />
      ) : (
        <Icon
          name="checkmark-circle"
          size={20}
          color={isDisabled ? '#9CA3AF' : 'white'}
        />
      )}
      <Text
        className={`text-base font-semibold ml-2 ${
          isDisabled ? 'text-gray-500' : 'text-white'
        }`}
      >
        {isLoading ? 'Saving Deviation...' : 'Save Deviation'}
      </Text>
    </View>
  </TouchableOpacity>
);

const RequirementsInfo: React.FC<{
  hasDescription: boolean;
  hasMedia: boolean;
}> = ({ hasDescription, hasMedia }) => {
  if (hasDescription && hasMedia) return null;

  return (
    <View className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
      <Text className="text-yellow-800 font-medium mb-1">Requirements</Text>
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

const DebugInfo: React.FC<{
  ringId?: string;
  isLiveTracking: boolean;
  hasCameraPermission: boolean;
  mediaCount: number;
  location: { latitude: number; longitude: number };
}> = ({
  ringId,
  isLiveTracking,
  hasCameraPermission,
  mediaCount,
  location,
}) => (
  <View className="mt-4 p-3 bg-gray-100 rounded-lg border border-gray-300">
    <Text className="text-gray-800 text-sm font-medium mb-1">Debug Info</Text>
    <Text className="text-gray-700 text-xs">Ring ID: {ringId || 'None'}</Text>
    <Text className="text-gray-700 text-xs">
      Live Tracking: {isLiveTracking ? 'Active' : 'Inactive'}
    </Text>
    <Text className="text-gray-700 text-xs">
      Camera Permission: {hasCameraPermission ? 'Granted' : 'Denied'}
    </Text>
    <Text className="text-gray-700 text-xs">Media Count: {mediaCount}</Text>
    <Text className="text-gray-700 text-xs">
      Location: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
    </Text>
  </View>
);

export default CaptureDeviationScreen;
