// components/GPSAcquiringModal.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, Modal, ActivityIndicator, Animated } from 'react-native';

interface GPSAcquiringModalProps {
  visible: boolean;
  attempt?: number;
  maxAttempts?: number;
}

const GPSAcquiringModal: React.FC<GPSAcquiringModalProps> = ({
  visible,
  attempt = 1,
  maxAttempts = 3,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      // Pulsing animation
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();

      return () => pulse.stop();
    }
  }, [visible, pulseAnim]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
    >
      <View className="flex-1 bg-black/60 justify-center items-center px-6">
        <View className="bg-white rounded-3xl p-8 w-full max-w-sm items-center shadow-2xl">
          {/* GPS Icon with Pulse Animation */}
          <Animated.View
            style={{
              transform: [{ scale: pulseAnim }],
            }}
            className="mb-6"
          >
            <View className="w-20 h-20 bg-blue-100 rounded-full items-center justify-center">
              <View className="w-16 h-16 bg-blue-500 rounded-full items-center justify-center">
                <Text className="text-white text-3xl">📡</Text>
              </View>
            </View>
          </Animated.View>

          {/* Title */}
          <Text className="text-xl font-bold text-gray-900 mb-2">
            Acquiring GPS Signal
          </Text>

          {/* Subtitle */}
          <Text className="text-sm text-gray-600 text-center mb-6">
            Searching for satellites...
            {'\n'}
            Please ensure you're outdoors with a clear view of the sky
          </Text>

          {/* Attempt Counter */}
          <View className="flex-row items-center mb-6">
            <Text className="text-sm font-medium text-gray-700">
              Attempt {attempt} of {maxAttempts}
            </Text>
          </View>

          {/* Progress Indicator */}
          <View className="flex-row items-center space-x-2">
            {[...Array(maxAttempts)].map((_, index) => (
              <View
                key={index}
                className={`h-2 rounded-full flex-1 ${
                  index < attempt
                    ? 'bg-blue-500'
                    : index === attempt - 1
                    ? 'bg-blue-300'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </View>

          {/* Loading Spinner */}
          <ActivityIndicator size="large" color="#3B82F6" className="mt-6" />

          {/* Tips */}
          <View className="mt-6 bg-blue-50 rounded-xl p-4 w-full">
            <Text className="text-xs font-semibold text-blue-900 mb-2">
              💡 Tips for Better GPS Signal:
            </Text>
            <Text className="text-xs text-blue-800 leading-5">
              • Move to an open area away from buildings{'\n'}• Ensure location
              services are enabled{'\n'}• Wait a few moments for satellite lock
              {'\n'}• Avoid areas with heavy tree cover
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default GPSAcquiringModal;
