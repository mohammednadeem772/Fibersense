// screens/MeterScannerScreen.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  StatusBar,
  Animated,
  TouchableOpacity,
  Vibration,
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  TapGestureHandler,
  PinchGestureHandler,
  State,
} from 'react-native-gesture-handler';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { CustomHeader } from '../components/CustomHeader';
import CustomButton from '../components/CustomButton';
import Slider from '@react-native-community/slider';
import { STORAGE_KEY } from '../storage/storageKeys';
import { useAlert } from '../components/AlertProvider';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PREVIEW_HEIGHT = 360;

interface MeterReading {
  id: number;
  reading: string;
  location: { lat: number; long: number };
  timestamp: number;
}

const MeterScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { showAlert } = useAlert();
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === 'back') || devices[0];
  const cameraRef = useRef<Camera>(null);

  const [hasPermission, setHasPermission] = useState(false);
  const [reading, setReading] = useState('');
  const { location } = useLiveLocation();
  const [ocrResults, setOcrResults] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [zoom, setZoom] = useState<number>(0);
  const lastScale = useRef<number>(1);
  const [isFocusedIndicator, setIsFocusedIndicator] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const [isFullScreen, setIsFullScreen] = useState(false);
  const animFull = useRef(new Animated.Value(0)).current;

  // Slider fade
  const sliderOpacity = useRef(new Animated.Value(0)).current;
  const fadeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Prevent overlapping scans
  const isScanningRef = useRef(false);

  const captureAndScan = useCallback(async () => {
    if (!cameraRef.current || isScanningRef.current) return;
    isScanningRef.current = true;
    setIsScanning(true);

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: 'off',
      });
      const path =
        Platform.OS === 'android' ? `file://${photo.path}` : photo.path;
      const result = await TextRecognition.recognize(path);
      const blocks = result.blocks || [];

      const finalReading = result.text?.replace(/\s/g, '') || '';
      setReading(finalReading);

      // Vibrate on successful scan
      if (finalReading) Vibration.vibrate(200);

      const previewHeight = isFullScreen ? SCREEN_HEIGHT : PREVIEW_HEIGHT;
      const scaleX = SCREEN_WIDTH / (photo.width || SCREEN_WIDTH);
      const scaleY = previewHeight / (photo.height || previewHeight);

      const mapped = blocks.map((block: any) => {
        const b = block.bounding;
        return {
          text: block.text,
          bounding: b
            ? {
                left: b.left * scaleX,
                top: b.top * scaleY,
                width: (b.right - b.left) * scaleX,
                height: (b.bottom - b.top) * scaleY,
              }
            : { left: 0, top: 0, width: 0, height: 0 },
        };
      });

      setOcrResults(mapped);
      setIsFullScreen(false);
    } catch (err) {
      console.log('OCR error:', err);
    } finally {
      isScanningRef.current = false;
      setIsScanning(false);
    }
  }, [
    cameraRef,
    isFullScreen,
    setReading,
    setOcrResults,
    setIsFullScreen,
    setIsScanning,
  ]); // ✅ All dependencies included

  const saveReadingToStorage = async (newReading: MeterReading) => {
    try {
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      const existingReadings: MeterReading[] = existingData
        ? JSON.parse(existingData)
        : [];
      const updatedReadings = [newReading, ...existingReadings];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReadings));
      return true;
    } catch (error) {
      console.error('Error saving reading:', error);
      return false;
    }
  };

  const handleSaveReading = async () => {
    if (!reading || !location) {
      showAlert('Error', 'No reading or location available');
      return;
    }
    setIsSaving(true);
    const newReading: MeterReading = {
      id: Date.now(),
      reading,
      location: { lat: location.latitude, long: location.longitude },
      timestamp: Date.now(),
    };
    const success = await saveReadingToStorage(newReading);
    setIsSaving(false);
    if (success) {
      showAlert('Success', 'Meter reading saved successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      showAlert('Error', 'Failed to save reading. Please try again.');
    }
  };

  // PINCH -> ZOOM
  const onPinchEvent = (event: any) => {
    const scale = event.nativeEvent.scale ?? 1;
    const delta = (scale - lastScale.current) * 0.8;
    lastScale.current = scale;

    setZoom(prev => {
      const max = device?.maxZoom ?? 1;
      const newZ = Math.min(Math.max(prev + delta, 0), max);

      // Show slider on zoom
      Animated.timing(sliderOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
      // Clear previous timeout
      if (fadeTimeout.current) clearTimeout(fadeTimeout.current);
      fadeTimeout.current = setTimeout(() => {
        Animated.timing(sliderOpacity, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }).start();
      }, 1200);

      return newZ;
    });
  };

  const onPinchStateChange = (event: any) => {
    if (
      event.nativeEvent.state === State.END ||
      event.nativeEvent.oldState === State.ACTIVE
    ) {
      lastScale.current = 1;
    }
  };

  const onTap = async (event: any) => {
    const { x, y } = event.nativeEvent;
    setIsFocusedIndicator({ x, y });
    setTimeout(() => setIsFocusedIndicator(null), 800);

    const normalizedX = x / SCREEN_WIDTH;
    const normalizedY = y / (isFullScreen ? SCREEN_HEIGHT : PREVIEW_HEIGHT);
    try {
      if (cameraRef.current && cameraRef.current.focus) {
        // @ts-ignore
        await cameraRef.current.focus({ x: normalizedX, y: normalizedY });
      }
    } catch {}
  };

  const toggleFullScreen = () => setIsFullScreen(s => !s);

  useEffect(() => {
    Animated.timing(animFull, {
      toValue: isFullScreen ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [isFullScreen, animFull]);

  useEffect(() => {
    (async () => {
      const cam = await Camera.requestCameraPermission();
      setHasPermission(cam === 'granted');
    })();
  }, []);

  useEffect(() => {
    let interval: any = null;
    if (hasPermission && device) {
      interval = setInterval(() => {
        if (!isScanningRef.current) captureAndScan();
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [hasPermission, device, captureAndScan]);

  if (!device || !hasPermission) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <Icon name="camera-outline" size={64} color="#9CA3AF" />
        <Text className="text-gray-600 text-lg mt-4">Loading camera...</Text>
      </View>
    );
  }

  const containerHeight = animFull.interpolate({
    inputRange: [0, 1],
    outputRange: [PREVIEW_HEIGHT, SCREEN_HEIGHT],
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle={isFullScreen ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {!isFullScreen && (
          <CustomHeader
            title="Scan Meter"
            showBackButton
            headerStyle="minimal"
          />
        )}

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          {/* Camera Preview */}
          <Animated.View
            className={`${
              isFullScreen ? 'm-0' : 'm-4 rounded-2xl'
            } overflow-hidden bg-gray-900 shadow-lg`}
            style={{ height: containerHeight }}
          >
            <PinchGestureHandler
              onGestureEvent={onPinchEvent}
              onHandlerStateChange={onPinchStateChange}
            >
              <TapGestureHandler onActivated={onTap}>
                <View style={{ flex: 1 }}>
                  <Camera
                    ref={cameraRef}
                    style={{ flex: 1 }}
                    device={device}
                    isActive
                    photo
                    zoom={zoom}
                    enableZoomGesture={false}
                  />

                  {ocrResults.map((block, idx) => (
                    <View
                      key={idx}
                      className="absolute border-2 border-emerald-400"
                      style={{
                        left: block.bounding.left,
                        top: block.bounding.top,
                        width: block.bounding.width,
                        height: block.bounding.height,
                      }}
                    />
                  ))}

                  {isFocusedIndicator && (
                    <View
                      style={{
                        position: 'absolute',
                        left: isFocusedIndicator.x - 32,
                        top: isFocusedIndicator.y - 32,
                        width: 64,
                        height: 64,
                        borderWidth: 2,
                        borderColor: '#ffd166',
                        borderRadius: 8,
                      }}
                    />
                  )}

                  {/* Fullscreen toggle */}
                  <View className="absolute top-3 right-3">
                    <TouchableOpacity
                      onPress={toggleFullScreen}
                      className="bg-black bg-opacity-40 p-2 rounded-lg"
                    >
                      <Icon
                        name={
                          isFullScreen ? 'contract-outline' : 'expand-outline'
                        }
                        size={22}
                        color="#fff"
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Zoom slider */}
                  <Animated.View
                    className="absolute bottom-5 left-4 right-4"
                    style={{ opacity: sliderOpacity }}
                  >
                    <Slider
                      value={zoom}
                      minimumValue={0}
                      maximumValue={device?.maxZoom ?? 1}
                      minimumTrackTintColor="#10B981"
                      maximumTrackTintColor="#D1D5DB"
                      thumbTintColor="#10B981"
                      onValueChange={setZoom}
                    />
                  </Animated.View>

                  {/* Scanning indicator */}
                  {isScanning && (
                    <View className="absolute bottom-5 right-5 bg-black bg-opacity-50 px-3 py-2 rounded-full flex-row items-center">
                      <View className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                      <Text className="text-white text-xs font-semibold">
                        Scanning...
                      </Text>
                    </View>
                  )}
                </View>
              </TapGestureHandler>
            </PinchGestureHandler>
          </Animated.View>

          {!isFullScreen && (
            <>
              {/* Reading Card */}
              <View className="mb-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-5 shadow-sm border border-purple-100 m-4">
                <View className="flex-row items-center mb-4">
                  <View className="bg-slate-300 p-2 rounded-lg">
                    <Icon name="speedometer-outline" size={24} color="black" />
                  </View>
                  <Text className="text-lg font-bold text-gray-800 ml-3">
                    Detected Reading
                  </Text>
                </View>
                <View className="bg-white rounded-xl p-4 border border-slate-200">
                  <Text className="text-black text-3xl font-extrabold tracking-wider text-center">
                    {reading || 'Waiting for scan...'}
                  </Text>
                </View>
              </View>

              {/* Location Card */}
              {location && (
                <View className="mb-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-5 shadow-sm border border-blue-100 m-4">
                  <View className="flex-row items-center mb-4">
                    <View className="bg-slate-300 p-2 rounded-lg">
                      <Icon name="location-outline" size={24} color="black" />
                    </View>
                    <Text className="text-lg font-bold text-gray-800 ml-3">
                      Location
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <View className="flex-1 bg-white rounded-xl p-4 mr-2 border border-slate-400">
                      <Text className="text-gray-500 text-xs font-semibold mb-1 uppercase tracking-wide">
                        Latitude
                      </Text>
                      <Text className="text-gray-900 text-base font-bold font-mono">
                        {location.latitude.toFixed(6)}
                      </Text>
                    </View>
                    <View className="flex-1 bg-white rounded-xl p-4 ml-2 border border-slate-400">
                      <Text className="text-gray-500 text-xs font-semibold mb-1 uppercase tracking-wide">
                        Longitude
                      </Text>
                      <Text className="text-gray-900 text-base font-bold font-mono">
                        {location.longitude.toFixed(6)}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Info Card */}
              <View className="bg-amber-50 rounded-xl p-4 border border-amber-200 m-4">
                <View className="flex-row items-start">
                  <Icon
                    name="information-circle-outline"
                    size={20}
                    color="#F59E0B"
                  />
                  <Text className="text-amber-800 text-sm ml-2 flex-1">
                    Position your camera to clearly capture the meter display.
                    The system scans automatically every 5 seconds.
                  </Text>
                </View>
              </View>
            </>
          )}
        </ScrollView>

        {!isFullScreen && (
          <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-5 py-4">
            <CustomButton
              title="Save Reading"
              onPress={handleSaveReading}
              iconPosition="left"
              buttonClassName="bg-black py-4 rounded-lg mb-4"
              textClassName="text-white text-center text-lg font-semibold"
              disabled={!reading || !location}
              loading={isSaving}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default MeterScannerScreen;
