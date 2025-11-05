import React from 'react';
import { View, Text } from 'react-native';

interface InfoRowProps {
  label: string;
  value: string;
  boldValue?: boolean;
}

export const InfoRow: React.FC<InfoRowProps> = ({
  label,
  value,
  boldValue = true,
}) => (
  <View className="flex-row justify-between items-center">
    <Text className="text-sm text-gray-600">{label}</Text>
    <Text
      className={`text-sm text-gray-900 ${boldValue ? 'font-semibold' : ''}`}
    >
      {value}
    </Text>
  </View>
);
