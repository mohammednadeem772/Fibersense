// screens/DashboardScreen.tsx
import React, { useEffect, useMemo } from 'react';
import { View, FlatList } from 'react-native';
import { NavigationProps, Block } from '../types';
import StatCard from '../components/StatCard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DynamicCard } from '../components/DynamicCard';
import { blocks as originalBlocks, dashboardStats } from '../data/dummyData';
import { useLiveLocation } from '../hooks/useLiveLocation';

const StatsHeaderComponent = () => (
  <View className="bg-gray-50 p-4 pb-2 z-10">
    <View className="bg-blue-600 p-4 rounded-xl mb-4">
      <View className="flex-row flex-wrap justify-between">
        {dashboardStats.map((stat, index) => (
          <StatCard
            key={index}
            value={stat.value}
            label={stat.label}
            icon={stat.iconName}
            className={stat.className}
          />
        ))}
      </View>
    </View>
  </View>
);

const DashboardScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const { location, isReady } = useLiveLocation();

  // Update blocks based on current location
  const blocks: Block[] = useMemo(() => {
    // console.log('useMemo triggered with location:', location);
    console.log("isReady",isReady,"location",location)
    if (!isReady || !location) {
      console.log('No location available yet. Returning original blocks.');
      return originalBlocks;
    }

    const updatedBlocks = originalBlocks.map(block => {
      const updatedRingRoutes = block.ringRoutes.map(route => {
        const newCoords = route.coords.map((_, idx) => {
          const newCoord = {
            latitude: location.latitude + idx * 0.0001,
            longitude: location.longitude + idx * 0.0001,
          };
          return newCoord;
        });

        return {
          ...route,
          coords: newCoords,
        };
      });

      return {
        ...block,
        ringRoutes: updatedRingRoutes,
      };
    });
    return updatedBlocks;
  }, [location, isReady]);

  const handleViewBlock = (block: Block) => {
    navigation.navigate('BlockOverview', { block });
  };

  const renderBlock = ({ item }: { item: Block }) => (
    <DynamicCard
      variant="view"
      data={{
        name: item.name,
        status: item.status,
        dueDate: item.dueDate,
        gps: item.gps,
        distance: item.distance,
      }}
      onPress={() => handleViewBlock(item)}
    />
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <FlatList
        data={blocks}
        renderItem={renderBlock}
        keyExtractor={item => item.id}
        className="bg-gray-50"
        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 20 }}
        ListHeaderComponent={StatsHeaderComponent}
        stickyHeaderIndices={[0]}
      />
    </SafeAreaView>
  );
};

export default DashboardScreen;
