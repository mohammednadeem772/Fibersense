// components/BlockViewCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ProgressBar } from 'react-native-paper'; // Assuming you use react-native-paper for ProgressBar
import Icon from 'react-native-vector-icons/Feather';

interface Block {
  id: string;
  name: string;
  dueDate: string;
  gps: { completed: number; total: number };
  distance: { covered: number; total: number };
  status: 'Assigned' | 'In Progress' | 'Completed' | 'Review' | 'Not Started';
}

interface BlockViewCardProps {
  block: Block;
  onPressView: () => void;
}

const getStatusColor = (status: Block['status']): string => {
  switch (status) {
    case 'Completed':
      return 'bg-orange-400';
    case 'In Progress':
      return 'bg-blue-600';
    case 'Assigned':
      return 'bg-green-600';
    case 'Review':
      return 'bg-yellow-400';
    default:
      return 'bg-gray-500';
  }
};

const getProgressBarColor = (status: Block['status']): string => {
  switch (status) {
    case 'Completed':
      return '#F97316'; // Orange
    case 'In Progress':
      return '#3B82F6'; // Blue
    case 'Assigned':
      return '#10B981'; // Green
    case 'Review':
      return '#F59E0B'; // Yellow
    default:
      return '#6B7280'; // Gray
  }
};

const BlockViewCard: React.FC<BlockViewCardProps> = ({
  block,
  onPressView,
}) => {
  const statusColor = getStatusColor(block.status);
  const gpsProgress = block.gps.completed / block.gps.total;
  const distanceProgress = block.distance.covered / block.distance.total;

  return (
    <View className="bg-white rounded-xl p-4 shadow-lg border border-gray-400 mb-4 mx-2">
      {/* Block Header */}
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-row items-center">
          <Icon name="map-pin" size={20} color="#333" className="mr-2" />
          <Text className="text-xl font-bold text-gray-800">
            Block: {block.name}
          </Text>
        </View>
        <View className={`px-3 py-1 rounded-full ${statusColor}`}>
          <Text className="text-white text-xs font-medium">{block.status}</Text>
        </View>
      </View>

      {/* Due Date & Gram Panchayats Completed */}
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center">
          <Icon name="calendar" size={16} color="gray" className="mr-1" />
          <Text className="text-gray-600 text-sm">
            Due Date: {block.dueDate}
          </Text>
        </View>
        <Text className="text-gray-600 text-sm">
          Gram Panchayats:{' '}
          <Text className="font-bold text-gray-800">{block.gps.completed}</Text>{' '}
          / {block.gps.total} GPs
        </Text>
      </View>

      {/* Progress Bar - Gram Panchayats */}
      <View className="mb-2">
        <Text className="text-sm text-gray-600 mb-1">Gram Panchayats</Text>
        <ProgressBar
          progress={gpsProgress}
          color={getProgressBarColor(block.status)}
          style={{ height: 8, borderRadius: 4, backgroundColor: '#E5E7EB' }}
        />
      </View>

      {/* Distance Covered */}
      <View className="flex-row justify-between mb-3">
        <Text className="text-gray-600 text-sm">Distance Covered</Text>
        <Text className="text-gray-800 font-medium text-sm">
          {block.distance.covered} / {block.distance.total} KMs
        </Text>
      </View>

      {/* Progress Bar - Distance Covered */}
      <View className="mb-4">
        <ProgressBar
          progress={distanceProgress}
          // Using a distinct green for distance progress
          color="#10B981"
          style={{ height: 8, borderRadius: 4, backgroundColor: '#E5E7EB' }}
        />
      </View>

      {/* Totals & View Block Button */}
      <View className="flex-row justify-between items-center mt-3">
        {/* Total GPs Card */}
        <View className="items-center bg-blue-50 py-2 px-3 rounded-lg border border-blue-100 flex-1 mr-2">
          <Text className="text-blue-700 text-xl font-bold">
            {block.gps.total}
          </Text>
          <Text className="text-blue-500 text-xs">Total GPs</Text>
        </View>
        {/* Total Distance Card */}
        <View className="items-center bg-green-50 py-2 px-3 rounded-lg border border-green-100 flex-1 ml-2">
          <Text className="text-green-700 text-xl font-bold">
            {block.distance.total} KM
          </Text>
          <Text className="text-green-500 text-xs">Total Distance</Text>
        </View>
      </View>

      {/* View Block Button - Reusing ActionButton logic but styling it to look like the image */}
      <TouchableOpacity
        onPress={onPressView}
        className="bg-black py-3 rounded-lg mt-4"
      >
        <Text className="text-white text-center text-lg font-semibold">
          View Block
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default BlockViewCard;
