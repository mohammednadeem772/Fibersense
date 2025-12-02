import React from 'react';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { ActivityIndicator } from 'react-native';

interface StatusViewProps {
  loading?: boolean;
  error?: boolean;
  loadingMessage?: string;
  errorMessage?: string;
  fullScreen?: boolean;
  logo?: any; // optional logo/image
  errorImage?: any; // optional error image
  activityIndicatorSize?: 'small' | 'large';
  activityIndicatorColor?: string;
}

const StatusView: React.FC<StatusViewProps> = ({
  loading = false,
  error = null,
  loadingMessage,
  errorMessage,
  fullScreen = true,
  logo,
  errorImage,
  activityIndicatorSize = 'large',
  activityIndicatorColor = '#2563EB',
}) => {
  if (loading) {
    return (
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        className={`flex justify-center items-center p-4 ${
          fullScreen ? 'flex-1 w-full h-full' : ''
        }`}
      >
        {logo ? (
          <View>{logo}</View>
        ) : (
          <Ionicons name="cloud-download-outline" size={64} color="#2563EB" />
        )}
        <ActivityIndicator
          size={activityIndicatorSize}
          color={activityIndicatorColor}
          className="mt-4"
        />
        {loadingMessage && (
          <Text className="mt-3 text-lg text-blue-600 text-center">
            {loadingMessage}
          </Text>
        )}
      </Animated.View>
    );
  }

  if (error) {
    return (
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        className={`flex justify-center items-center p-4 ${
          fullScreen ? 'flex-1 w-full h-full' : ''
        }`}
      >
        {errorImage ? (
          <View>{errorImage}</View>
        ) : (
          <Ionicons name="alert-circle-outline" size={64} color="#DC2626" />
        )}
        <Text className="text-red-600 text-lg text-center mt-4">
          {errorMessage || error}
        </Text>
      </Animated.View>
    );
  }

  return null;
};

export default StatusView;
