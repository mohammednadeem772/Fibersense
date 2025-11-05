import React from 'react';
import { View, Text } from 'react-native';

interface StatusBadgeProps {
  status: string;
  colorClass: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  colorClass,
}) => (
  <View className={`px-3 py-1 rounded-full ${colorClass}`}>
    <Text className="text-white text-xs font-semibold">{status}</Text>
  </View>
);
