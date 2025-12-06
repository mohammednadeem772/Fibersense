import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  type?: 'primary' | 'outline' | 'custom';
  icon?: keyof typeof Icon.glyphMap;
  iconPosition?: 'left' | 'right';
  buttonClassName?: string;
  textClassName?: string;
  disabled?: boolean;
  loading?: boolean; // NEW
}

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  type = 'primary',
  icon,
  iconPosition = 'left',
  buttonClassName = '',
  textClassName = '',
  disabled = false,
  loading = false,
}) => {
  // presets
  const baseButton = 'py-3.5 rounded-lg flex-row items-center justify-center';
  const baseText = 'text-white text-center text-lg font-semibold';

  const presetButton =
    type === 'primary'
      ? 'bg-black'
      : type === 'outline'
      ? 'border-2 border-black bg-transparent'
      : '';

  const presetText =
    type === 'primary' ? 'text-white' : type === 'outline' ? 'text-black' : '';

  const finalColor = presetText.includes('white') ? 'white' : 'black';

  return (
    <TouchableOpacity
      disabled={disabled || loading}
      onPress={onPress}
      className={`${presetButton} ${buttonClassName || baseButton} ${
        disabled || loading ? 'opacity-60' : ''
      }`}
    >
      {/* Loading Spinner */}
      {loading && (
        <ActivityIndicator
          size="small"
          color={finalColor}
          style={{ marginRight: title ? 8 : 0 }}
        />
      )}

      {/* Left Icon */}
      {!loading && icon && iconPosition === 'left' && (
        <Icon
          name={icon}
          size={22}
          color={finalColor}
          style={{ marginRight: 8 }}
        />
      )}

      {/* Title */}
      <Text className={`${presetText} ${textClassName || baseText}`}>
        {title}
      </Text>

      {/* Right Icon */}
      {!loading && icon && iconPosition === 'right' && (
        <Icon
          name={icon}
          size={22}
          color={finalColor}
          style={{ marginLeft: 8 }}
        />
      )}
    </TouchableOpacity>
  );
};

export default CustomButton;
