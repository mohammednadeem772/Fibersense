import React from 'react';
import { View, Text, TextInput } from 'react-native';

interface CustomInputProps {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric';
}

const CustomInput: React.FC<CustomInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  editable = true,
  secureTextEntry = false,
  keyboardType = 'default',
}) => {
  return (
    <View className="mb-6">
      <Text className="text-lg text-black mb-1">{label}</Text>
      <TextInput
        className="border border-gray-300 rounded-lg p-3 text-lg text-black bg-white"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        editable={editable}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </View>
  );
};

export default CustomInput;
