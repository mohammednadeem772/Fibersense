// components/LoadingSpinner.tsx
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

interface LoadingSpinnerProps {
  size?: number | 'small' | 'large';
  color?: string;
  text?: string;
  textColor?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = '#000',
  text = 'Loading...',
  textColor = '#000',
}) => {
  return (
    <View className="flex-1 justify-center items-center bg-white">
      <ActivityIndicator size={size} color={color} />
      {text && <Text className={`mt-2 text-${textColor}`}>{text}</Text>}
    </View>
  );
};

export default LoadingSpinner;
