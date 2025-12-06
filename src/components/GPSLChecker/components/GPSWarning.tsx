import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { GPSStatus } from '../../hooks/useGPS';

interface GPSWarningProps {
  isVisible: boolean;
  hasPermission: boolean;
  isLocationEnabled: boolean;
  isLoading: boolean;
  onRequestPermission: () => Promise<boolean>;
  onCheckPermission?: () => Promise<boolean>;
  onOpenSettings?: () => Promise<void>;
  onOpenLocationSettings?: () => Promise<void>;
  onDismiss: () => void;
  title?: string;
  message?: string;
  showDismissButton?: boolean;
  autoHideDuration?: number;
  warningType?: 'permission' | 'service' | 'error';
}

export const GPSWarning: React.FC<GPSWarningProps> = ({
  isVisible,
  hasPermission,
  isLocationEnabled,
  isLoading,
  onRequestPermission,
  onCheckPermission,
  onOpenSettings,
  onOpenLocationSettings,
  onDismiss,
  title,
  message,
  showDismissButton = true,
  autoHideDuration,
  warningType = hasPermission && !isLocationEnabled ? 'service' : 'permission',
}) => {
  const [internalVisible, setInternalVisible] = useState(isVisible);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(20))[0];

  const actualWarningType = warningType || 
    (!hasPermission ? 'permission' : !isLocationEnabled ? 'service' : 'error');

  const getWarningContent = () => {
    switch (actualWarningType) {
      case 'service':
        return {
          title: title || 'Location Services Disabled',
          message: message || 'Location services are disabled on your device.',
          icon: 'location-off-outline',
          iconColor: '#f59e0b',
          bgColor: 'bg-amber-50',
          borderColor: 'border-amber-200',
          textColor: 'text-amber-800',
          buttonText: 'Enable Location',
          buttonColor: 'bg-amber-500',
        };
      case 'permission':
        return {
          title: title || 'Location Permission Required',
          message: message || 'This app needs location permission.',
          icon: 'location-outline',
          iconColor: '#3b82f6',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          textColor: 'text-blue-800',
          buttonText: 'Grant Permission',
          buttonColor: 'bg-blue-500',
        };
      case 'error':
        return {
          title: title || 'Location Error',
          message: message || 'There was an error accessing location services.',
          icon: 'warning-outline',
          iconColor: '#ef4444',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
          buttonText: 'Retry',
          buttonColor: 'bg-red-500',
        };
      default:
        return {
          title: title || 'Location Issue',
          message: message || 'There is an issue with location services.',
          icon: 'location-outline',
          iconColor: '#6b7280',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800',
          buttonText: 'Fix Issue',
          buttonColor: 'bg-gray-500',
        };
    }
  };

  const warningContent = getWarningContent();

  const handleDismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 20,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setInternalVisible(false);
      onDismiss();
    });
  }, [fadeAnim, slideAnim, onDismiss]);

  const handleRetry = useCallback(async () => {
    if (onCheckPermission) {
      await onCheckPermission();
    }
  }, [onCheckPermission]);

  const handleEnable = useCallback(async () => {
    if (actualWarningType === 'service' && onOpenLocationSettings) {
      await onOpenLocationSettings();
    } else if (actualWarningType === 'permission') {
      await onRequestPermission();
    } else {
      await handleRetry();
    }
    
    if (!isLoading) {
      setTimeout(() => {
        handleDismiss();
      }, 1000);
    }
  }, [actualWarningType, onRequestPermission, onOpenLocationSettings, handleRetry, isLoading, handleDismiss]);

  const handleSettings = useCallback(async () => {
    if (onOpenSettings) {
      await onOpenSettings();
    }
    handleDismiss();
  }, [onOpenSettings, handleDismiss]);

  useEffect(() => {
    const shouldShow = isVisible && 
      ((!hasPermission && actualWarningType === 'permission') || 
       (!isLocationEnabled && actualWarningType === 'service') || 
       actualWarningType === 'error');
    
    if (shouldShow && !isLoading) {
      setInternalVisible(true);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      if (autoHideDuration) {
        const timer = setTimeout(() => {
          handleDismiss();
        }, autoHideDuration);
        return () => clearTimeout(timer);
      }
    } else {
      handleDismiss();
    }
  }, [
    isVisible,
    hasPermission,
    isLocationEnabled,
    isLoading,
    actualWarningType,
    autoHideDuration,
    fadeAnim,
    slideAnim,
    handleDismiss,
  ]);

  if (!internalVisible) return null;

  return (
    <Animated.View
      className="absolute bottom-4 left-4 right-4 z-50"
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View className={`${warningContent.bgColor} rounded-xl shadow-2xl border ${warningContent.borderColor}`}>
        <View className="p-4">
          <View className="flex-row items-center">
            <View className={`${warningContent.bgColor.replace('50', '100')} p-2 rounded-lg`}>
              <Icon name={warningContent.icon} size={24} color={warningContent.iconColor} />
            </View>
            <View className="ml-3 flex-1">
              <Text className={`${warningContent.textColor} font-bold text-base`}>
                {warningContent.title}
              </Text>
              <Text className={`${warningContent.textColor.replace('800', '600')} text-sm mt-1`}>
                {warningContent.message}
              </Text>
            </View>
            {showDismissButton && (
              <TouchableOpacity onPress={handleDismiss} className="p-1">
                <Icon name="close-outline" size={20} color="#6b7280" />
              </TouchableOpacity>
            )}
          </View>

          <View className="mt-4 flex-row space-x-3">
            <TouchableOpacity
              onPress={handleEnable}
              disabled={isLoading}
              className={`flex-1 py-3 rounded-lg ${warningContent.buttonColor} ${isLoading ? 'opacity-50' : ''}`}
            >
              {isLoading ? (
                <Text className="text-white text-center font-semibold">
                  Checking...
                </Text>
              ) : (
                <Text className="text-white text-center font-semibold">
                  {warningContent.buttonText}
                </Text>
              )}
            </TouchableOpacity>

            {(onOpenSettings || onOpenLocationSettings) && (
              <TouchableOpacity
                onPress={actualWarningType === 'service' ? onOpenLocationSettings : handleSettings}
                className="flex-1 py-3 rounded-lg border border-gray-300"
              >
                <Text className="text-gray-700 text-center font-medium">
                  Settings
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {Platform.OS === 'android' && (
            <Text className="text-gray-400 text-xs text-center mt-3">
              {actualWarningType === 'service' 
                ? 'Enable in Settings → Location' 
                : 'Enable in Settings → Apps → This App → Permissions'}
            </Text>
          )}
          
          {Platform.OS === 'ios' && (
            <Text className="text-gray-400 text-xs text-center mt-3">
              {actualWarningType === 'service' 
                ? 'Enable in Settings → Privacy → Location Services' 
                : 'Enable in Settings → This App → Location'}
            </Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
};