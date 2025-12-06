// components/StatCard.tsx
import React from 'react';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { HEX_COLOR_MAP } from './colors';

interface StatCardProps {
  value: string | number;
  label: string;
  icon?: string;
  className?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  icon,
  className,
  variant = 'default',
}) => {
  // Color variants
  const variantStyles = {
    default: {
      bg: 'bg-white',
      value: 'text-gray-900',
      label: 'text-gray-600',
      icon: 'text-gray-500',
      border: 'border border-gray-100',
    },
    primary: {
      bg: 'bg-blue-50',
      value: 'text-blue-700',
      label: 'text-blue-600',
      icon: 'text-blue-500',
      border: 'border border-blue-100',
    },
    success: {
      bg: 'bg-emerald-50',
      value: 'text-emerald-700',
      label: 'text-emerald-600',
      icon: 'text-emerald-500',
      border: 'border border-emerald-100',
    },
    warning: {
      bg: 'bg-amber-50',
      value: 'text-amber-700',
      label: 'text-amber-600',
      icon: 'text-amber-500',
      border: 'border border-amber-100',
    },
    error: {
      bg: 'bg-red-50',
      value: 'text-red-700',
      label: 'text-red-600',
      icon: 'text-red-500',
      border: 'border border-red-100',
    },
  };

  const styles = variantStyles[variant] || variantStyles.default;
  const iconTailwindClass = styles.icon;
  const iconHexColor = HEX_COLOR_MAP[iconTailwindClass];

  return (
    <View
      className={`flex-1 min-w-[140px] p-5 rounded-2xl ${styles.bg} ${styles.border} shadow-xs ${className}`}
      style={{
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      }}
    >
      {/* Value and Icon Row */}
      <View className="flex-row items-end justify-between mb-2">
        <Text className={`text-3xl font-bold ${styles.value}`}>{value}</Text>

        {/* Modern icon treatment */}
        {icon && (
          <View className={`p-2 rounded-full ${styles.bg} bg-opacity-50`}>
            <Ionicons
              name={getIconName(icon)}
              size={20}
              className={styles.icon}
              color={iconHexColor}
            />
          </View>
        )}
      </View>

      {/* Label with subtle styling */}
      <Text className={`text-sm font-medium ${styles.label} tracking-wide`}>
        {label}
      </Text>
    </View>
  );
};

// Helper function to map icon names
const getIconName = (icon: string): string => {
  const iconMap: { [key: string]: string } = {
    check: 'checkmark-circle',
    users: 'people',
    eye: 'eye',
    time: 'time',
    alert: 'alert-circle',
    trending: 'trending-up',
    download: 'download',
    upload: 'upload',
  };

  return iconMap[icon] || icon;
};

export default StatCard;
