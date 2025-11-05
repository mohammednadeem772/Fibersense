import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StatusBar,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp as NativeStackNavigationProp } from '@react-navigation/stack';
import IonIcon from 'react-native-vector-icons/Ionicons';

// Define navigation types based on your stack
type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  SettingsPermission: undefined;
  BluetoothConnection: undefined;
  BlockOverview: undefined;
  RingDetail: undefined;
  CaptureDeviation: undefined;
  BOQ: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface CustomHeaderProps {
  title: string;
  showBackButton?: boolean;
  rightComponent?: React.ReactNode;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  onBackPress?: () => void;
  headerStyle?: 'default' | 'minimal';
  // Chip props
  chipLabel?: string;
  chipColor?: string;
  chipTextColor?: string;
  onChipPress?: () => void;
  chipPosition?: 'left' | 'right' | 'center';
  // Custom styles
  containerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  chipStyle?: StyleProp<ViewStyle>;
}

export const CustomHeader: React.FC<CustomHeaderProps> = ({
  title,
  showBackButton = true,
  rightComponent,
  backgroundColor = '#ffffff',
  textColor = '#000000',
  borderColor = '#e5e7eb',
  onBackPress,
  headerStyle = 'default',
  // Chip props
  chipLabel,
  chipColor = '#3B82F6',
  chipTextColor = '#ffffff',
  chipPosition = 'right',
  onChipPress,
  // Custom styles
  containerStyle,
  titleStyle,
  chipStyle,
}) => {
  const navigation = useNavigation<NavigationProp>();

  const handleBackPress = (): void => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const renderChip = () => {
    if (!chipLabel) return null;

    return (
      <TouchableOpacity onPress={onChipPress}>
        <View
          className="px-3 py-1 rounded-full"
          style={[{ backgroundColor: chipColor }, chipStyle]}
        >
          <Text
            className="text-xs font-medium"
            style={{ color: chipTextColor }}
          >
            {chipLabel}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTitleSection = () => {
    if (!chipLabel) {
      return (
        <Text
          className="text-xl font-bold flex-1 text-center"
          style={[{ color: textColor }, titleStyle]}
        >
          {title}
        </Text>
      );
    }

    if (chipPosition === 'center') {
      return (
        <View className="flex-1 items-center">
          <Text
            className="text-xl font-bold text-center mb-1"
            style={[{ color: textColor }, titleStyle]}
          >
            {title}
          </Text>
          {renderChip()}
        </View>
      );
    }

    return (
      <View className="flex-1 flex-row items-center justify-center">
        {chipPosition === 'left' && (
          <View className="mr-2">{renderChip()}</View>
        )}
        <Text
          className="text-xl font-bold"
          style={[{ color: textColor }, titleStyle]}
        >
          {title}
        </Text>
        {chipPosition === 'right' && (
          <View className="ml-2">{renderChip()}</View>
        )}
      </View>
    );
  };

  const renderLeftSection = () => {
    const shouldShowChip = chipLabel && chipPosition === 'left';
    return (
      <View className="flex-1 flex-row items-center">
        {showBackButton && (
          <TouchableOpacity
            onPress={handleBackPress}
            className="flex-row items-center"
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <IonIcon name="arrow-back-outline" size={28} color={textColor} />
          </TouchableOpacity>
        )}
        {shouldShowChip && <View className="ml-3">{renderChip()}</View>}
      </View>
    );
  };

  const renderCenterSection = () => {
    const shouldShowChip = chipLabel && chipPosition === 'center';

    return (
      <View className="flex-1 items-center justify-center">
        <Text
          className="text-xl font-bold text-center"
          style={[{ color: textColor }, titleStyle]}
        >
          {title}
        </Text>
        {shouldShowChip && <View className="mt-1">{renderChip()}</View>}
      </View>
    );
  };

  const renderRightSection = () => {
    const shouldShowChip = chipLabel && chipPosition === 'right';
    return (
      <View className="flex-1 flex-row justify-end items-center">
        {shouldShowChip && <View className="mr-3">{renderChip()}</View>}
        {rightComponent}
      </View>
    );
  };

  if (headerStyle === 'minimal') {
    const shouldShowLeftChip = chipLabel && chipPosition === 'left';
    const shouldShowCenterChip = chipLabel && chipPosition === 'center';
    const shouldShowRightChip = chipLabel && chipPosition === 'right';

    return (
      <View
        className="px-4 py-4 mb-2 border-b flex-row items-center"
        style={[
          {
            backgroundColor,
            borderBottomColor: borderColor,
            borderBottomWidth: 1,
          },
          containerStyle,
        ]}
      >
        {/* Left Section - Back Button + Left Chip */}
        <View className="flex-1 flex-row items-center">
          {showBackButton && (
            <TouchableOpacity
              onPress={handleBackPress}
              className="flex-row items-center"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <IonIcon name="arrow-back-outline" size={24} color={textColor} />
            </TouchableOpacity>
          )}
          {shouldShowLeftChip && <View className="ml-2">{renderChip()}</View>}
        </View>

        {/* Center Section - Title + Center Chip */}
        <View className="flex-1 items-center justify-center">
          <Text
            className="text-lg font-semibold text-center"
            style={{ color: textColor }}
          >
            {title}
          </Text>
          {shouldShowCenterChip && <View className="mt-1">{renderChip()}</View>}
        </View>

        {/* Right Section - Right Chip + Custom Component */}
        <View className="flex-1 flex-row justify-end items-center">
          {shouldShowRightChip && <View className="mr-2">{renderChip()}</View>}
          {rightComponent}
        </View>
      </View>
    );
  }

  return (
    <View>
      <StatusBar backgroundColor={backgroundColor} barStyle="dark-content" />
      <View
        className="py-2 border-b flex-row items-center justify-evenly mb-1 rounded-lg"
        style={[
          {
            backgroundColor,
            borderBottomColor: borderColor,
            borderBottomWidth: 1,
          },
          containerStyle,
        ]}
      >
        {renderLeftSection()}
        {renderCenterSection()}
        {renderRightSection()}
      </View>
    </View>
  );
};
