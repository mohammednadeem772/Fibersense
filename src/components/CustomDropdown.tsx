import React from 'react';
import { View, Text } from 'react-native';
import { Picker } from '@react-native-picker/picker';

interface CustomDropdownProps {
  label: string;
  selectedValue: string;
  onValueChange: (value: string) => void;
  options: string[];
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  label,
  selectedValue,
  onValueChange,
  options,
}) => {
  return (
    <View className="mb-6">
      <Text className="text-lg text-black mb-1">{label}</Text>
      <View
        className="border border-gray-300 rounded-lg text-black bg-white"
        style={{ overflow: 'hidden' }}
      >
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          style={{ color: 'black', height: 50 }}
          dropdownIconColor="black"
        >
          {options.map(option => (
            <Picker.Item key={option} label={option} value={option} />
          ))}
        </Picker>
      </View>
    </View>
  );
};

export default CustomDropdown;
