// components/LoadingSpinner.tsx
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Text, View, Animated, Easing, Image } from 'react-native';

interface LoadingSpinnerProps {
  size?: number | 'small' | 'large';
  color?: string;
  text?: string;
  textColor?: string;
  useCustomLogo?: boolean;
  logoSource?: any; // require('./path/to/logo.png')
  logoSize?: number;
  animationType?: 'spin' | 'pulse' | 'bounce' | 'fade';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = '#000',
  text = 'Loading...',
  textColor = '#000',
  useCustomLogo = false,
  logoSource,
  logoSize = 80,
  animationType = 'spin',
}) => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;
  const bounceValue = useRef(new Animated.Value(0)).current;
  const fadeValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!useCustomLogo) return;

    let animation: Animated.CompositeAnimation;

    switch (animationType) {
      case 'spin':
        animation = Animated.loop(
          Animated.timing(spinValue, {
            toValue: 1,
            duration: 1500,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        );
        break;

      case 'pulse':
        animation = Animated.loop(
          Animated.sequence([
            Animated.timing(pulseValue, {
              toValue: 1.2,
              duration: 600,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(pulseValue, {
              toValue: 1,
              duration: 600,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ])
        );
        break;

      case 'bounce':
        animation = Animated.loop(
          Animated.sequence([
            Animated.timing(bounceValue, {
              toValue: -20,
              duration: 400,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(bounceValue, {
              toValue: 0,
              duration: 400,
              easing: Easing.bounce,
              useNativeDriver: true,
            }),
          ])
        );
        break;

      case 'fade':
        animation = Animated.loop(
          Animated.sequence([
            Animated.timing(fadeValue, {
              toValue: 1,
              duration: 800,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(fadeValue, {
              toValue: 0.3,
              duration: 800,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ])
        );
        break;
    }

    animation.start();

    return () => animation.stop();
  }, [useCustomLogo, animationType, spinValue, pulseValue, bounceValue, fadeValue]);

  const getAnimatedStyle = () => {
    switch (animationType) {
      case 'spin':
        return {
          transform: [
            {
              rotate: spinValue.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '360deg'],
              }),
            },
          ],
        };

      case 'pulse':
        return {
          transform: [{ scale: pulseValue }],
        };

      case 'bounce':
        return {
          transform: [{ translateY: bounceValue }],
        };

      case 'fade':
        return {
          opacity: fadeValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 1],
          }),
        };

      default:
        return {};
    }
  };

  return (
    <View className="flex-1 justify-center items-center bg-white">
      {useCustomLogo && logoSource ? (
        <Animated.View style={getAnimatedStyle()}>
          <Image
            source={logoSource}
            style={{
              width: logoSize,
              height: logoSize,
              resizeMode: 'contain',
            }}
          />
        </Animated.View>
      ) : (
        <ActivityIndicator size={size} color={color} />
      )}
      
      {text && (
        <Text
          style={{ color: textColor }}
          className="mt-4 text-base font-medium"
        >
          {text}
        </Text>
      )}
    </View>
  );
};

export default LoadingSpinner;