// Create a new file LoadingOverlay.tsx:
import React from 'react';
import { View, Animated, ActivityIndicator, Text } from 'react-native';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  message = 'Loading map...',
}) => {
  if (!isLoading) return null;

  return (
    <View className="absolute inset-0 bg-white/90 z-50 items-center justify-center">
      <Animated.View
        className="items-center justify-center"
        style={{
          transform: [{ scale: new Animated.Value(1) }],
        }}
      >
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-4 text-gray-700 font-medium">{message}</Text>
        <Text className="mt-2 text-gray-500 text-sm">
          Please wait while we load your routes...
        </Text>
      </Animated.View>
    </View>
  );
};
