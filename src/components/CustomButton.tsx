import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { LucideIcon } from 'lucide-react-native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  type?: 'primary' | 'outline' | 'custom';
  icon?: LucideIcon; // optional icon component
  iconPosition?: 'left' | 'right';
  buttonClassName?: string; 
  textClassName?: string;
  disabled?: boolean;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  type = 'primary',
  icon: Icon,
  iconPosition = 'left',
  buttonClassName = '',
  textClassName = '',
  disabled = false,
}) => {
  // default style presets
  const baseButton = 'py-3.5 rounded-lg flex-row items-center justify-center';
  const baseText = 'text-white text-center text-lg font-semibold';

  const presetButton =
    type === 'primary'
      ? 'bg-black'
      : type === 'outline'
      ? 'border-2 border-black bg-transparent'
      : ''; // for custom, no preset (user can pass class)

  const presetText =
    type === 'primary' ? 'text-white' : type === 'outline' ? 'text-black' : '';

  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      className={`${presetButton} ${buttonClassName ? buttonClassName : baseButton} ${
        disabled ? 'opacity-70' : ''
      }`}
    >
      {Icon && iconPosition === 'left' && (
        <Icon
          size={22}
          color={presetText.includes('white') ? 'white' : 'black'}
          className="mr-2"
        />
      )}
      <Text className={`${presetText} ${textClassName ? textClassName : baseText}`}>
        {title}
      </Text>
      {Icon && iconPosition === 'right' && (
        <Icon
          size={22}
          color={presetText.includes('white') ? 'white' : 'black'}
          className="ml-2"
        />
      )}
    </TouchableOpacity>
  );
};

export default CustomButton;
