// screens/CaptureDeviationScreen.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProps } from '../types';
import { RootState } from '../store/store';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/Ionicons';
import Video from 'react-native-video';
import { CustomHeader } from '../components/CustomHeader';
import { useLiveTracking } from '../hooks/useLiveTracking';
import { useLiveLocation } from '../hooks/useLiveLocation';

interface MediaItem {
  uri: string;
  type: 'photo' | 'video';
  timestamp: number;
  location: {
    latitude: number;
    longitude: number;
  };
  title?: string;
  videoLocations?: Array<{
    latitude: number;
    longitude: number;
    timestamp: number;
  }>;
}

const CaptureDeviationScreen: React.FC<NavigationProps> = ({
  navigation,
  route,
}) => {
  const { isReady:isLocationReady, location: liveLocationData } = useLiveLocation(); 
  const { ringId, currentLocation: initialLocation } = route.params || {};
  const reduxLocation = useSelector(
    (state: RootState) => state.location.currentLocation,
  );

  const [description, setDescription] = useState<string>('');
  const [capturedMedia, setCapturedMedia] = useState<MediaItem[]>([]);
  const [hasCameraPermission, setHasCameraPermission] =
    useState<boolean>(false);
  const [showMediaPreview, setShowMediaPreview] = useState<boolean>(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [showCamera, setShowCamera] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  
  useEffect(() => {
    if (liveLocationData && isLocationReady) {
      console.log("liveLocationData",liveLocationData,"isLocationReady",isLocationReady)
    }
  }, [liveLocationData,isLocationReady])
  

  // Enhanced live tracking for real-time location with ring-specific ID
  const {
    currentLocation: liveLocation,
    getCurrentPosition,
    isTracking: isLiveTracking,
    startLiveTracking,
    stopLiveTracking,
  } = useLiveTracking({
    routeId: `${ringId || 'unknown'}`,
    autoStart: false, // Don't auto-start
    updateInterval: 5000, // 3 seconds for media capture
    enableHighAccuracy: true,
    distanceFilter: 3,
  });

  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.back || devices.find(d => d.position === 'back');
  const videoLocationsRef = useRef<
    Array<{ latitude: number; longitude: number; timestamp: number }>
  >([]);
  const locationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get current location (prefer live location, then initial, then redux)
  const getCurrentLocation = useCallback((): {
    latitude: number;
    longitude: number;
  } => {
    return (
      liveLocation ||
      initialLocation ||
      reduxLocation || { latitude: 0, longitude: 0 }
    );
  }, [liveLocation, initialLocation, reduxLocation]);

  useEffect(() => {
    // Start tracking when component mounts
    const initTracking = async () => {
      try {
        console.log('🚀 Starting deviation tracking...');
        await startLiveTracking();
      } catch (error) {
        console.error('Failed to start deviation tracking:', error);
      }
    };

    initTracking();
  }, [startLiveTracking]);

  useEffect(() => {
    checkCameraPermission();
    loadCapturedMedia();

    // Start live tracking when component mounts
    startLiveTracking();

    return () => {
      // Cleanup on unmount
      stopLiveTracking();
      stopLocationTracking();
    };
  }, []);

  // Load previously captured media
  const loadCapturedMedia = async () => {
    try {
      if (!ringId) return;

      const storedMedia = await AsyncStorage.getItem(
        `deviation_media_${ringId}`,
      );
      if (storedMedia) {
        const media = JSON.parse(storedMedia);
        setCapturedMedia(media);
        console.log(`📸 Loaded ${media.length} media items for deviation`);
      }
    } catch (error) {
      console.error('Error loading captured media:', error);
    }
  };

  // Save media to storage
  const saveMediaToStorage = async (media: MediaItem[]) => {
    try {
      if (!ringId) return;

      await AsyncStorage.setItem(
        `deviation_media_${ringId}`,
        JSON.stringify(media),
      );
    } catch (error) {
      console.error('Error saving media:', error);
    }
  };

  const checkCameraPermission = async (): Promise<void> => {
    try {
      const cameraPermission = await Camera.requestCameraPermission();
      const microphonePermission = await Camera.requestMicrophonePermission();

      const hasPermission =
        cameraPermission === 'granted' && microphonePermission === 'granted';
      setHasCameraPermission(hasPermission);

      if (!hasPermission) {
        Alert.alert(
          'Camera Permission Required',
          'This app needs camera and microphone permissions to capture photos and videos.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Grant Permission', onPress: checkCameraPermission },
          ],
        );
      }
    } catch (error) {
      console.error('Error checking camera permission:', error);
      setHasCameraPermission(false);
    }
  };

  const handleTakePhoto = async (): Promise<void> => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Camera not ready');
      return;
    }

    if (isRecording) {
      Alert.alert('Error', 'Cannot take photo while recording video');
      return;
    }

    try {
      setIsCapturing(true);

      // Get precise current location at capture moment
      const currentPosition = await getCurrentPosition();

      const photo = await cameraRef.current.takePhoto({
        flash: 'on',
        quality: 0.8,
        onPictureSaved: async photo => {
          // Get ending location
          const endPosition = await getCurrentPosition();
          videoLocationsRef.current.push({
            latitude: endPosition.latitude,
            longitude: endPosition.longitude,
            timestamp: Date.now(),
          });
        },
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

      const updatedMedia = [...capturedMedia, newMedia];
      setCapturedMedia(updatedMedia);
      await saveMediaToStorage(updatedMedia);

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

  const startLocationTracking = () => {
    videoLocationsRef.current = [];
    locationIntervalRef.current = setInterval(async () => {
      try {
        const position = await getCurrentPosition();
        videoLocationsRef.current.push({
          latitude: position.latitude,
          longitude: position.longitude,
          timestamp: Date.now(),
        });
        console.log(
          `📍 Video location tracked: ${position.latitude.toFixed(
            5,
          )}, ${position.longitude.toFixed(5)}`,
        );
      } catch (error) {
        console.error('Error tracking video location:', error);
      }
    }, 1000); // Track location every second during recording
  };

  const stopLocationTracking = () => {
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
  };

  const handleStartRecording = async (): Promise<void> => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Camera not ready');
      return;
    }

    try {
      setIsCapturing(true);

      // Get precise starting location
      const startPosition = await getCurrentPosition();
      videoLocationsRef.current = [
        {
          latitude: startPosition.latitude,
          longitude: startPosition.longitude,
          timestamp: Date.now(),
        },
      ];

      setIsRecording(true);
      startLocationTracking();

      await cameraRef.current.startRecording({
        flash: 'off',
        onRecordingFinished: async video => {
          stopLocationTracking();

          // Get ending location
          const endPosition = await getCurrentPosition();
          videoLocationsRef.current.push({
            latitude: endPosition.latitude,
            longitude: endPosition.longitude,
            timestamp: Date.now(),
          });

          const newMedia: MediaItem = {
            uri: `file://${video.path}`,
            type: 'video',
            timestamp: Date.now(),
            location: {
              latitude: startPosition.latitude,
              longitude: startPosition.longitude,
            },
            title: description || `Video ${capturedMedia.length + 1}`,
            videoLocations: [...videoLocationsRef.current],
          };

          const updatedMedia = [...capturedMedia, newMedia];
          setCapturedMedia(updatedMedia);
          await saveMediaToStorage(updatedMedia);

          setIsRecording(false);
          setIsCapturing(false);

          Alert.alert(
            'Success',
            `Video recorded!\nDuration: ${Math.round(
              (videoLocationsRef.current[videoLocationsRef.current.length - 1]
                .timestamp -
                videoLocationsRef.current[0].timestamp) /
                1000,
            )}s\nLocations tracked: ${videoLocationsRef.current.length}`,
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

  const handleViewMedia = (media: MediaItem): void => {
    setSelectedMedia(media);
    setShowMediaPreview(true);
  };

  const handleDeleteMedia = (mediaToDelete: MediaItem): void => {
    Alert.alert('Delete Media', 'Are you sure you want to delete this media?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updatedMedia = capturedMedia.filter(
            media => media.timestamp !== mediaToDelete.timestamp,
          );
          setCapturedMedia(updatedMedia);
          await saveMediaToStorage(updatedMedia);
          setShowMediaPreview(false);
          setSelectedMedia(null);
        },
      },
    ]);
  };

  const handleAddBOQ = (): void => {
    navigation.navigate('BOQ', { ringId });
  };

  const handleCancel = (): void => {
    if (capturedMedia.length > 0 || description.trim()) {
      Alert.alert(
        'Discard Changes',
        'You have unsaved media and description. Are you sure you want to discard?',
        [
          {
            text: 'Keep Editing',
            style: 'cancel',
          },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => {
              // Don't stop tracking when going back
              navigation.goBack();
            },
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
      setIsCapturing(true);

      const currentLoc = getCurrentLocation();
      const deviationData = {
        ringId,
        description: description.trim(),
        location: currentLoc,
        media: capturedMedia,
        timestamp: Date.now(),
        mediaCount: capturedMedia.length,
        photos: capturedMedia.filter(m => m.type === 'photo').length,
        videos: capturedMedia.filter(m => m.type === 'video').length,
      };

      // Save deviation data with timestamp
      const deviationKey = `deviation_${ringId}_${Date.now()}`;
      await AsyncStorage.setItem(deviationKey, JSON.stringify(deviationData));

      // Also update the ring's media storage
      await AsyncStorage.setItem(
        `captured_media_${ringId}`,
        JSON.stringify(capturedMedia),
      );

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
              setCapturedMedia([]);
              AsyncStorage.removeItem(`deviation_media_${ringId}`);
              navigation.goBack();
            },
          },
        ],
      );
    } catch (error) {
      console.error('Error saving deviation:', error);
      Alert.alert('Error', 'Failed to save deviation. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  const MediaPreviewModal = () => (
    <Modal
      visible={showMediaPreview}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowMediaPreview(false)}
    >
      <View className="flex-1 bg-black/95 justify-center items-center">
        <TouchableOpacity
          className="absolute top-12 right-6 z-10 bg-black/50 rounded-full p-2"
          onPress={() => setShowMediaPreview(false)}
        >
          <Icon name="close" size={28} color="white" />
        </TouchableOpacity>

        {selectedMedia && (
          <View className="w-full px-6">
            <View className="bg-black rounded-2xl overflow-hidden">
              {selectedMedia.type === 'photo' ? (
                <View className="relative">
                  <Image
                    source={{ uri: selectedMedia.uri }}
                    style={{ width: '100%', height: 400 }}
                    resizeMode="contain"
                  />
                  <View className="absolute bottom-3 left-3 right-3 bg-black/80 rounded-lg p-3">
                    <View className="flex-row items-center mb-2">
                      <Icon name="location" size={16} color="#10B981" />
                      <Text className="text-white text-xs font-semibold ml-2">
                        LOCATION DATA
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <View>
                        <Text className="text-gray-400 text-xs">Latitude</Text>
                        <Text className="text-white text-sm font-mono">
                          {selectedMedia.location.latitude.toFixed(5)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-gray-400 text-xs">Longitude</Text>
                        <Text className="text-white text-sm font-mono">
                          {selectedMedia.location.longitude.toFixed(5)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                <View className="relative">
                  <Video
                    source={{ uri: selectedMedia.uri }}
                    style={{ width: '100%', height: 400 }}
                    resizeMode="contain"
                    controls={true}
                    paused={false}
                  />
                  <View className="absolute bottom-3 left-3 right-3 bg-black/80 rounded-lg p-3">
                    <View className="flex-row items-center mb-2">
                      <Icon name="location" size={16} color="#10B981" />
                      <Text className="text-white text-xs font-semibold ml-2">
                        VIDEO LOCATION DATA
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <View>
                        <Text className="text-gray-400 text-xs">Start Lat</Text>
                        <Text className="text-white text-sm font-mono">
                          {selectedMedia.location.latitude.toFixed(5)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-gray-400 text-xs">Start Lng</Text>
                        <Text className="text-white text-sm font-mono">
                          {selectedMedia.location.longitude.toFixed(5)}
                        </Text>
                      </View>
                    </View>
                    {selectedMedia.videoLocations && (
                      <View className="mt-2">
                        <Text className="text-gray-400 text-xs">
                          Locations Tracked
                        </Text>
                        <Text className="text-white text-sm font-mono">
                          {selectedMedia.videoLocations.length} points
                        </Text>
                        <Text className="text-gray-400 text-xs mt-1">
                          Duration
                        </Text>
                        <Text className="text-white text-sm font-mono">
                          {Math.round(
                            (selectedMedia.videoLocations[
                              selectedMedia.videoLocations.length - 1
                            ].timestamp -
                              selectedMedia.videoLocations[0].timestamp) /
                              1000,
                          )}
                          s
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>

            <View className="bg-white/10 rounded-lg p-4 mt-4">
              <Text className="text-white text-center text-sm">
                Captured: {new Date(selectedMedia.timestamp).toLocaleString()}
              </Text>
              <Text className="text-gray-300 text-center text-xs mt-1">
                Type: {selectedMedia.type.toUpperCase()}
              </Text>
              {selectedMedia.title && (
                <Text className="text-white text-center text-sm mt-1">
                  Title: {selectedMedia.title}
                </Text>
              )}
            </View>

            <TouchableOpacity
              className="bg-red-600 rounded-lg py-4 mt-4 items-center"
              onPress={() => handleDeleteMedia(selectedMedia)}
            >
              <View className="flex-row items-center">
                <Icon name="trash-outline" size={20} color="white" />
                <Text className="text-white text-lg font-semibold ml-2">
                  Delete Media
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );

  const currentLoc = getCurrentLocation();

  return (
    <ScrollView
      className="flex-1 bg-white"
      showsVerticalScrollIndicator={false}
    >
      <MediaPreviewModal />

      {/* Header */}
      <CustomHeader
        title={'Capture Deviation'}
        showBackButton={true}
        chipLabel={'Cancel'}
        chipColor="#dc2626"
        chipPosition="right"
        onChipPress={handleCancel}
        headerStyle="minimal"
      />

      <View className="px-6 pb-6">
        {/* Camera Preview Section */}
        <View
          className="mt-6 mb-6 rounded-2xl overflow-hidden bg-black"
          style={{ height: 360 }}
        >
          {hasCameraPermission && device ? (
            <View className="relative h-full">
              <Camera
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                device={device}
                isActive={showCamera}
                photo={true}
                video={true}
                audio={true}
              />

              {/* Recording Indicator */}
              {isRecording && (
                <View className="absolute top-4 left-4 bg-red-600 px-3 py-1.5 rounded-md flex-row items-center">
                  <View className="w-2 h-2 bg-white rounded-full mr-2" />
                  <Text className="text-white text-xs font-semibold">
                    Recording...
                  </Text>
                </View>
              )}

              {/* Capture Indicator */}
              {isCapturing && !isRecording && (
                <View className="absolute top-4 left-4 bg-blue-600 px-3 py-1.5 rounded-md flex-row items-center">
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-white text-xs font-semibold ml-2">
                    Capturing...
                  </Text>
                </View>
              )}

              {/* Live Location Overlay on Camera */}
              <View className="absolute bottom-4 left-4 right-4 bg-black/80 rounded-lg p-3 border border-white/20">
                <View className="flex-row items-center mb-2">
                  <Icon name="location" size={16} color="#10B981" />
                  <Text className="text-white text-sm font-semibold ml-2">
                    {isLiveTracking ? 'LIVE LOCATION' : 'CURRENT LOCATION'}
                  </Text>
                  {isLiveTracking && (
                    <View className="w-2 h-2 bg-green-500 rounded-full ml-2 animate-pulse" />
                  )}
                </View>
                <View className="flex-row justify-between">
                  <View className="flex-1">
                    <Text className="text-gray-300 text-xs">Latitude</Text>
                    <Text className="text-white text-sm font-mono mt-0.5">
                      {currentLoc.latitude.toFixed(5)}
                    </Text>
                  </View>
                  <View className="flex-1 items-end">
                    <Text className="text-gray-300 text-xs">Longitude</Text>
                    <Text className="text-white text-sm font-mono mt-0.5">
                      {currentLoc.longitude.toFixed(5)}
                    </Text>
                  </View>
                </View>
                {isLiveTracking && (
                  <Text className="text-green-400 text-xs mt-1 text-center">
                    Live updates active • 1s intervals
                  </Text>
                )}
              </View>
            </View>
          ) : (
            <View className="h-full bg-gray-900 items-center justify-center p-6">
              <Icon name="camera-outline" size={48} color="#6B7280" />
              <Text className="text-gray-400 text-base mt-4 text-center">
                {hasCameraPermission
                  ? 'Camera not available'
                  : 'Camera permission required'}
              </Text>
              <Text className="text-gray-500 text-sm mt-2 text-center">
                {!hasCameraPermission &&
                  'This app needs camera and microphone access to capture photos and videos.'}
              </Text>
              <TouchableOpacity
                className="bg-blue-600 px-6 py-3 rounded-lg mt-4"
                onPress={checkCameraPermission}
              >
                <Text className="text-white text-sm font-semibold">
                  {hasCameraPermission ? 'Retry Camera' : 'Grant Permission'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Current Location Section */}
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
                {currentLoc.latitude.toFixed(5)}
              </Text>
            </View>

            <View className="flex-1">
              <Text className="text-gray-600 text-sm mb-1">Longitude</Text>
              <Text className="text-black text-base font-mono">
                {currentLoc.longitude.toFixed(5)}
              </Text>
            </View>
          </View>

          {isLiveTracking ? (
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                <Text className="text-green-600 text-sm">
                  Live tracking active
                </Text>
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

        {/* Deviation Description Section */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-bold text-black">
              Deviation Description
            </Text>
            <Text className="text-gray-500 text-sm">
              {description.length}/500
            </Text>
          </View>
          <TextInput
            className="bg-gray-50 rounded-lg p-4 text-black text-base min-h-[100px] border border-gray-300"
            placeholder="Describe the deviation reason (e.g., road blocked, construction, terrain obstacle)..."
            placeholderTextColor="#9CA3AF"
            value={description}
            onChangeText={text => setDescription(text.slice(0, 500))}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        {/* Media Capture Buttons */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-black mb-3">
            Capture Media
          </Text>

          <View className="flex-row justify-between mb-3">
            <TouchableOpacity
              className="flex-1 bg-black rounded-lg py-4 items-center mr-2"
              onPress={handleTakePhoto}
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
              onPress={isRecording ? handleStopRecording : handleStartRecording}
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
            onPress={handleAddBOQ}
          >
            <Icon name="cube-outline" size={20} color="black" />
            <Text className="text-black text-base font-semibold ml-2">
              Add BOQ Items
            </Text>
          </TouchableOpacity>
        </View>

        {/* Captured Media Grid */}
        {capturedMedia.length > 0 && (
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-bold text-black">
                Captured Media ({capturedMedia.length})
              </Text>
              <TouchableOpacity onPress={() => setCapturedMedia([])}>
                <Text className="text-red-500 text-sm font-medium">
                  Clear All
                </Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row flex-wrap -mr-2">
              {capturedMedia.map((media, index) => (
                <TouchableOpacity
                  key={`${media.timestamp}-${index}`}
                  className="w-[48%] mr-[4%] mb-4 bg-gray-100 rounded-lg overflow-hidden border border-gray-200"
                  style={{ aspectRatio: 1 }}
                  onPress={() => handleViewMedia(media)}
                >
                  {media.type === 'photo' ? (
                    <Image
                      source={{ uri: media.uri }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  ) : (
                    <View className="w-full h-full bg-gray-800 items-center justify-center">
                      <Icon name="play-circle" size={48} color="white" />
                      <Text className="text-white text-xs mt-2 font-semibold">
                        VIDEO
                      </Text>
                    </View>
                  )}

                  {/* Location Overlay on Thumbnail */}
                  <View className="absolute bottom-0 left-0 right-0 bg-black/80 p-2">
                    <Text className="text-white text-[10px] font-mono">
                      {media.location.latitude.toFixed(5)}
                    </Text>
                    <Text className="text-white text-[10px] font-mono">
                      {media.location.longitude.toFixed(5)}
                    </Text>
                  </View>

                  {/* Media Type Badge */}
                  <View className="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded">
                    <Text className="text-white text-[10px] font-bold">
                      {media.type.toUpperCase()}
                    </Text>
                  </View>

                  {/* Index Badge */}
                  <View className="absolute top-2 left-2 bg-blue-600 w-6 h-6 rounded-full items-center justify-center">
                    <Text className="text-white text-xs font-bold">
                      {index + 1}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Save Button */}
        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            !description.trim() || capturedMedia.length === 0 || isCapturing
              ? 'bg-gray-300'
              : 'bg-purple-600'
          }`}
          onPress={handleSaveDeviation}
          disabled={
            !description.trim() || capturedMedia.length === 0 || isCapturing
          }
        >
          <View className="flex-row items-center">
            {isCapturing ? (
              <ActivityIndicator size="small" color="#9CA3AF" />
            ) : (
              <Icon
                name="checkmark-circle"
                size={20}
                color={
                  !description.trim() ||
                  capturedMedia.length === 0 ||
                  isCapturing
                    ? '#9CA3AF'
                    : 'white'
                }
              />
            )}
            <Text
              className={`text-base font-semibold ml-2 ${
                !description.trim() || capturedMedia.length === 0 || isCapturing
                  ? 'text-gray-500'
                  : 'text-white'
              }`}
            >
              {isCapturing ? 'Saving Deviation...' : 'Save Deviation'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Requirements Info */}
        {(!description.trim() || capturedMedia.length === 0) && (
          <View className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <Text className="text-yellow-800 font-medium mb-1">
              Requirements
            </Text>
            {!description.trim() && (
              <View className="flex-row items-center mb-1">
                <Icon name="alert-circle" size={14} color="#D97706" />
                <Text className="text-yellow-700 text-sm ml-1">
                  Deviation description is required
                </Text>
              </View>
            )}
            {capturedMedia.length === 0 && (
              <View className="flex-row items-center">
                <Icon name="alert-circle" size={14} color="#D97706" />
                <Text className="text-yellow-700 text-sm ml-1">
                  At least one photo or video is required
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Debug Info (Development only) */}
        {__DEV__ && (
          <View className="mt-4 p-3 bg-gray-100 rounded-lg border border-gray-300">
            <Text className="text-gray-800 text-sm font-medium mb-1">
              Debug Info
            </Text>
            <Text className="text-gray-700 text-xs">
              Ring ID: {ringId || 'None'}
            </Text>
            <Text className="text-gray-700 text-xs">
              Live Tracking: {isLiveTracking ? 'Active' : 'Inactive'}
            </Text>
            <Text className="text-gray-700 text-xs">
              Camera Permission: {hasCameraPermission ? 'Granted' : 'Denied'}
            </Text>
            <Text className="text-gray-700 text-xs">
              Media Count: {capturedMedia.length}
            </Text>
            <Text className="text-gray-700 text-xs">
              Location: {currentLoc.latitude.toFixed(5)},{' '}
              {currentLoc.longitude.toFixed(5)}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};
export default CaptureDeviationScreen;
