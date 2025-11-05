// components/PermissionSwitch.tsx
import React from 'react';
import { View, Text, Switch } from 'react-native';

interface PermissionSwitchProps {
  label: string;
  icon?: string;
  value: boolean;
  onToggle: () => void;
}

const PermissionSwitch: React.FC<PermissionSwitchProps> = ({ label, icon, value, onToggle }) => {
  return (
    <View className="flex-row items-center justify-between bg-gray-50 rounded-lg p-4">
      <View className="flex-row items-center">
        {icon && <Text className="text-2xl mr-3">{icon}</Text>}
        <Text className="text-lg font-medium text-gray-800">{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#D1D5DB', true: '#0BAB33' }}
        thumbColor={value ? '#FFFFFF' : '#CF2A15'}
      />
    </View>
  );
};

export default PermissionSwitch;
