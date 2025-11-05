import React from 'react';
import { View, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Block } from '../types';
import {
  getStatusColor,
  getProgressColor,
  calculateProgress,
} from '../utils/helper';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';
import { StatBox } from './StatBox';
import { InfoRow } from './InfoRow';

interface BlockInfoCardProps {
  block: Block;
}

export const BlockInfoCard: React.FC<BlockInfoCardProps> = ({ block }) => {
  const statusColor = getStatusColor(block.status);
  const progressColor = getProgressColor(block.status);
  const gpsProgress = calculateProgress(block.gps.completed, block.gps.total);
  const distanceProgress = calculateProgress(
    block.distance.covered,
    block.distance.total,
  );

  return (
    <View className="bg-white rounded-2xl p-4 mx-4 mb-4 border border-gray-200 shadow-sm">
      {/* Header */}
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-row items-center">
          <Icon name="location-outline" size={20} color="#333" />
          <Text className="text-lg font-bold text-gray-900 ml-2">
            Block: {block.name}
          </Text>
        </View>
        <StatusBadge status={block.status} colorClass={statusColor} />
      </View>

      {/* Due Date */}
      <View className="flex-row items-center mb-4">
        <Icon name="calendar-outline" size={16} color="#6B7280" />
        <Text className="text-sm text-gray-600 ml-1">
          Due Date: {block.dueDate}
        </Text>
      </View>

      {/* Gram Panchayats */}
      <View className="mb-3">
        <InfoRow
          label="Gram Panchayats"
          value={`${block.gps.completed} / ${block.gps.total} GPs`}
        />
        <View className="mt-2">
          <ProgressBar progress={gpsProgress} colorClass={progressColor} />
        </View>
      </View>

      {/* Distance Covered */}
      <View className="mb-4">
        <InfoRow
          label="Distance Covered"
          value={`${block.distance.covered} / ${block.distance.total} KMs`}
        />
        <View className="mt-2">
          <ProgressBar progress={distanceProgress} colorClass="bg-green-500" />
        </View>
      </View>

      {/* Stats Row */}
      <View className="flex-row justify-between items-center">
        <View className="flex-1 mr-2">
          <StatBox
            value={block.gps.total}
            label="Total GPs"
            bgColor="bg-blue-50"
            textColor="text-blue-700"
            borderColor="border-blue-100"
          />
        </View>
        <View className="flex-1 ml-2">
          <StatBox
            value={`${block.distance.total} KM`}
            label="Total Distance"
            bgColor="bg-green-50"
            textColor="text-green-700"
            borderColor="border-green-100"
          />
        </View>
      </View>
    </View>
  );
};
