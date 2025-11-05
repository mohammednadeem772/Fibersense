import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { NavigationProps } from '../types';
import { Ring } from '../types';

const { width } = Dimensions.get('window');
const MAP_HEIGHT = width * 0.9;

// --- Data Structures ---
interface RingRoute {
  id: string;
  name: string;
  status: 'In Progress' | 'Not Started' | 'Completed';
  totalGPs: number;
  totalDistance: number;
  distanceCovered: number;
  images?: number;
  videos?: number;
  boq?: number;
}

interface Block {
  id: string;
  name: string;
  dueDate: string;
  gps: { completed: number; total: number };
  distance: { covered: number; total: number };
  ringRoutes: RingRoute[];
}

// --- Mock Data ---
const forbesganjBlock: Block = {
  id: '2',
  name: 'Forbesganj',
  dueDate: '12 Dec 2025',
  gps: { completed: 17, total: 29 },
  distance: { covered: 157.2, total: 232 },
  ringRoutes: [
    {
      id: 'R1',
      name: 'Ring 1',
      status: 'In Progress',
      totalGPs: 12,
      totalDistance: 58,
      distanceCovered: 17.2,
      images: 45,
      videos: 25,
      boq: 125,
    },
    {
      id: 'R2',
      name: 'Ring 2',
      status: 'Not Started',
      totalGPs: 14,
      totalDistance: 32,
      distanceCovered: 0,
    },
    {
      id: 'R3',
      name: 'Ring 3',
      status: 'Not Started',
      totalGPs: 12,
      totalDistance: 22,
      distanceCovered: 0,
    },
    {
      id: 'R4',
      name: 'Ring 4',
      status: 'Not Started',
      totalGPs: 9,
      totalDistance: 17,
      distanceCovered: 0,
    },
  ],
};

const BlockOverviewScreen: React.FC<NavigationProps> = ({
  navigation,
  route,
}) => {
  const block = route.params?.block || {
    id: '1',
    name: 'Forbesganj',
    dueDate: '12 Dec 2025',
    gps: { completed: 17, total: 29 },
    distance: { covered: 157.2, total: 232 },
    status: 'In Progress',
  };

  const rings: Ring[] = [
    {
      id: '1',
      name: 'Ring 1',
      blockId: '1',
      gps: { completed: 3, total: 12 },
      distance: { covered: 17.2, total: 58 },
      images: 45,
      videos: 25,
      boq: 125,
      status: 'In Progress',
    },
    {
      id: '2',
      name: 'Ring 2',
      blockId: '1',
      gps: { completed: 8, total: 10 },
      distance: { covered: 45, total: 50 },
      images: 30,
      videos: 15,
      boq: 80,
      status: 'In Progress',
    },
    {
      id: '3',
      name: 'Ring 3',
      blockId: '1',
      gps: { completed: 6, total: 7 },
      distance: { covered: 95, total: 124 },
      images: 25,
      videos: 10,
      boq: 60,
      status: 'Completed',
    },
  ];

  const getProgressPercentage = (completed: number, total: number): number => {
    return total > 0 ? (completed / total) * 100 : 0;
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#3B82F6', '#1E40AF']}
        className="px-6 pt-12 pb-8"
      >
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-2xl font-bold">
              Block: {block.name}
            </Text>
            <Text className="text-blue-100">Due Date: {block.dueDate}</Text>
          </View>
          <View className="bg-blue-500 px-3 py-1 rounded-full">
            <Text className="text-white text-sm font-medium">
              {block.status}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View className="flex-row justify-between mt-6">
          <View className="items-center">
            <Text className="text-white text-2xl font-bold">
              {block.gps.completed}/{block.gps.total}
            </Text>
            <Text className="text-blue-100 text-sm">Gram Panchayats</Text>
          </View>
          <View className="items-center">
            <Text className="text-white text-2xl font-bold">
              {block.distance.covered}/{block.distance.total} KM
            </Text>
            <Text className="text-blue-100 text-sm">Distance Covered</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Survey Routes */}
      <View className="p-6">
        <Text className="text-xl font-bold text-gray-800 mb-4">
          Survey Routes
        </Text>

        {rings.map(ring => (
          <TouchableOpacity
            key={ring.id}
            className="bg-white rounded-xl p-4 mb-4 shadow-sm"
            onPress={() => navigation.navigate('RingDetail', { ring })}
          >
            <View className="flex-row justify-between items-start mb-3">
              <Text className="text-lg font-bold text-gray-800">
                {ring.name}
              </Text>
              <View
                className={`px-2 py-1 rounded-full ${
                  ring.status === 'Completed'
                    ? 'bg-green-100'
                    : ring.status === 'In Progress'
                    ? 'bg-blue-100'
                    : 'bg-gray-100'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    ring.status === 'Completed'
                      ? 'text-green-800'
                      : ring.status === 'In Progress'
                      ? 'text-blue-800'
                      : 'text-gray-800'
                  }`}
                >
                  {ring.status}
                </Text>
              </View>
            </View>

            <View className="flex-row justify-between mb-3">
              <View>
                <Text className="text-gray-600 text-sm">Total GPs</Text>
                <Text className="text-gray-800 font-bold">
                  {ring.gps.total}
                </Text>
              </View>
              <View>
                <Text className="text-gray-600 text-sm">Images</Text>
                <Text className="text-gray-800 font-bold">{ring.images}</Text>
              </View>
              <View>
                <Text className="text-gray-600 text-sm">Videos</Text>
                <Text className="text-gray-800 font-bold">{ring.videos}</Text>
              </View>
              <View>
                <Text className="text-gray-600 text-sm">BOQ</Text>
                <Text className="text-gray-800 font-bold">{ring.boq}</Text>
              </View>
            </View>

            <View className="mt-2">
              <View className="flex-row justify-between mb-1">
                <Text className="text-gray-600 text-sm">Distance Covered</Text>
                <Text className="text-gray-800 font-medium text-sm">
                  {ring.distance.covered} / {ring.distance.total} KMs
                </Text>
              </View>
              <View className="w-full bg-gray-200 rounded-full h-2">
                <View
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: `${getProgressPercentage(
                      ring.distance.covered,
                      ring.distance.total,
                    )}%`,
                  }}
                />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

export default BlockOverviewScreen;
