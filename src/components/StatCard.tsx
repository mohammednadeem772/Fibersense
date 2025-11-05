// components/StatCard.tsx
import React from 'react';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface StatCardProps {
  value: string | number;
  label: string;
  icon?: string;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  icon,
  className,
}) => {
    console.log("ClassName",className)
  return (
    <View
      className={`items-center justify-center p-3 rounded-xl bg-white shadow-md ${className}`}
      style={{ minHeight: 80, elevation: 2 }} // Added elevation for a pronounced shadow
    >
      <View className="flex-row items-center mb-1">
        {/* Render Checkmark icon only for Approved card */}
        {icon === 'check' && (
          // Icon is large and black
          <Ionicons
            name="checkmark-sharp"
            size={30}
            color="black"
            className="mr-1"
          />
        )}
        {/* Value styling: Large, bold, dark text */}
        <Text className="text-4xl font-bold text-gray-900">{value}</Text>
      </View>

      {/* Label styling: Smaller, gray text */}
      <Text className="text-base font-medium text-gray-600 text-center">
        {label}
      </Text>
    </View>
  );
};

export default StatCard;
