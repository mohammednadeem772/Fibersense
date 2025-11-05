import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  onBack,
}) => (
  <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
    {onBack && (
      <TouchableOpacity onPress={onBack} className="mr-3 p-1">
        <Icon name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
    )}
    <Text className="text-xl font-bold text-gray-900">{title}</Text>
  </View>
);
