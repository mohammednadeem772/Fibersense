import React from 'react';
import { View } from 'react-native';

interface ProgressBarProps {
  progress: number;
  colorClass: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  colorClass,
}) => (
  <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
    <View
      className={`h-full rounded-full ${colorClass}`}
      style={{ width: `${progress}%` }}
    />
  </View>
);
