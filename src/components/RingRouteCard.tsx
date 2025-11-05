import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { RingRoute } from '../types';
import { getStatusColor, calculateProgress } from '../utils/helper';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';
import { InfoRow } from './InfoRow';

interface RingRouteCardProps {
  route: RingRoute;
  onPress: () => void;
}

export const RingRouteCard: React.FC<RingRouteCardProps> = ({
  route,
  onPress,
}) => {
  const isInProgress = route.status === 'In Progress';
  const statusColor = getStatusColor(route.status);
  const actionText = isInProgress ? 'Resume Survey' : 'Start Survey';
  const progress = calculateProgress(
    route.distanceCovered,
    route.totalDistance,
  );
  const buttonColor = isInProgress ? 'bg-blue-600' : 'bg-black';

  return (
    <View className="bg-white rounded-2xl p-4 mx-2 mb-4 border border-gray-200 shadow-sm">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center">
          {/* <MaterialCommunityIcons name="cog-outline" size={22} color="#333" /> */}
          <Image
            source={require('../assets/icons/ring-pin.png')}
            style={{ width: 22, height: 22 }}
          />
          <Text className="text-lg font-bold text-gray-900 ml-2">
            {route.name}
          </Text>
        </View>
        <StatusBadge status={route.status} colorClass={statusColor} />
      </View>

      {/* Stats Row */}
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-sm text-gray-600">
          Total GPs:{' '}
          <Text className="font-bold text-blue-600">{route.totalGPs}</Text>
        </Text>
        <Text className="text-sm text-gray-600">
          Total Distance:{' '}
          <Text className="font-bold text-green-600">
            {route.totalDistance} KM
          </Text>
        </Text>
      </View>

      {/* In Progress Details */}
      {isInProgress && route.images !== undefined && (
        <>
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row">
              <View className="flex-row items-center mr-4">
                <Icon name="image-outline" size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600 ml-1">
                  Images:{' '}
                  <Text className="font-bold text-gray-900">
                    {route.images}
                  </Text>
                </Text>
              </View>
              <View className="flex-row items-center">
                <Icon name="videocam-outline" size={14} color="#6B7280" />
                <Text className="text-sm text-gray-600 ml-1">
                  Videos:{' '}
                  <Text className="font-bold text-gray-900">
                    {route.videos}
                  </Text>
                </Text>
              </View>
            </View>
            <View className="flex-row items-center">
              <Image
                source={require('../assets/icons/boq-box.png')}
                style={{ width: 16, height: 16 }}
              />
              <Text className="text-sm text-gray-600 ml-1">
                BOQ:{' '}
                <Text className="font-bold text-gray-900">{route.boq}</Text>
              </Text>
            </View>
          </View>

          {/* Distance Progress */}
          <View className="mb-4">
            <InfoRow
              label="Distance Covered"
              value={`${route.distanceCovered} / ${route.totalDistance} KMs`}
            />
            <View className="mt-2">
              <ProgressBar progress={progress} colorClass="bg-blue-600" />
            </View>
          </View>
        </>
      )}

      {/* Not Started - Just Distance Line */}
      {!isInProgress && (
        <View className="mb-4">
          <InfoRow
            label="Distance Covered"
            value={`${route.distanceCovered} / ${route.totalDistance} KMs`}
          />
        </View>
      )}

      {/* Action Button */}
      <TouchableOpacity
        onPress={onPress}
        className={`py-3.5 rounded-xl ${buttonColor}`}
      >
        <Text className="text-white text-center text-base font-semibold">
          {actionText}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
