import React, { useEffect, useRef } from 'react';
import { Animated, Easing, ViewStyle, StyleProp } from 'react-native';

interface PulsingDotProps {
  active?: boolean;
  color?: string;
  inactiveColor?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

const PulsingDot: React.FC<PulsingDotProps> = ({
  active = false,
  color = '#EF4444', // Tailwind red-500
  inactiveColor = '#9CA3AF', // Tailwind gray-400
  size = 12,
  style,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;

    if (active) {
      loop = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1.4,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 0.4,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ]),
      );
      loop.start();
    } else {
      // Reset when inactive
      scale.setValue(1);
      opacity.setValue(1);
      loop?.stop?.();
    }

    return () => {
      loop?.stop?.();
    };
  }, [active, opacity, scale]);

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: active ? color : inactiveColor,
          transform: [{ scale }],
          opacity,
        },
        style,
      ]}
    />
  );
};

export default PulsingDot;
