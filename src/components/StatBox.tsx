import React from 'react';
import { View, Text } from 'react-native';

interface StatBoxProps {
  value: string | number;
  label: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const StatBox: React.FC<StatBoxProps> = ({
  value,
  label,
  bgColor,
  textColor,
  borderColor,
}) => (
  <View
    className={`items-center ${bgColor} py-3 px-4 rounded-xl flex-1 border ${borderColor}`}
  >
    <Text className={`text-2xl font-bold ${textColor}`}>{value}</Text>
    <Text className={`text-xs ${textColor} mt-1`}>{label}</Text>
  </View>
);
