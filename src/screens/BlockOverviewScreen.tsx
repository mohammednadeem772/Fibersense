import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Block, NavigationProps, RingRoute } from '../types';
import { MAP_HEIGHT, MapHeader } from '../components/MapHeader';
import { DynamicCard } from '../components/DynamicCard';
import { ScrollView } from 'react-native-gesture-handler';
import { CustomHeader } from '../components/CustomHeader';
import { INITIAL_REGION } from '../data/dummyData';
import { useInitialLocation } from '../hooks/useInitialLocation';

const BlockOverviewScreen: React.FC<NavigationProps> = ({
  navigation,
  route,
}) => {
  const { initialRegion, loading } = useInitialLocation();
  const [data, setData] = useState<Block | null>(null);

  useEffect(() => {
    if (route?.params?.block) {
      console.log("Routes-ring",route?.params?.block?.ringRoutes)
      setData(route.params.block);
    }
  }, [route?.params?.block]);

  const handleRingAction = (ring: RingRoute) => {
    // console.log(`Action for ring`, ring);
    navigation.navigate('RingDetail', { ring, block: data });
  };

  const renderRing = ({ item }: { item: RingRoute }) => (
    <DynamicCard
      variant="route"
      data={{
        name: item.name,
        status: item.status,
        totalGPs: item.totalGPs,
        totalDistance: item.totalDistance,
        distanceCovered: item.distanceCovered,
        images: item.images,
        videos: item.videos,
        boq: item.boq,
      }}
      onPress={() => handleRingAction(item)}
    />
  );

  const ListHeader = () => (
    <>
      {/* <MapHeader initialRegion={INITIAL_REGION} routes={ROUTE_COORDINATES} /> */}
      <View className="mt-4">
        <DynamicCard
          variant="info"
          data={{
            name: data?.name || 'Unknown Block',
            status: data?.status || 'Not Started',
            dueDate: data?.dueDate || 'N/A',
            gps: data?.gps || { completed: 0, total: 0 },
            distance: data?.distance || { covered: 0, total: 0 },
          }}
        />
      </View>
      <View className="px-4 mb-4">
        <Text className="text-xl font-bold text-gray-900">Survey Routes</Text>
      </View>
    </>
  );

  if (!data || loading || !initialRegion) {
    // Show loader or fallback when data is empty
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#000" />
        <Text>Loading block data...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <FlatList
        data={data.ringRoutes || []}
        renderItem={renderRing}
        keyExtractor={item => item.id}
        className="bg-gray-50 p-2"
        ListHeaderComponent={<ListHeader />}
        ListHeaderComponentStyle={{ marginTop: MAP_HEIGHT + 16 }}
        stickyHeaderIndices={[]}
        showsVerticalScrollIndicator={true}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
      {/* Sticky MapHeader outside FlatList */}
      <ScrollView
        className=" absolute flex-1 top-0 left-0 right-0 p-2 bg-white z-10"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <CustomHeader title={'Block Overview'} showBackButton={true} headerStyle='minimal' />
        <MapHeader
          initialRegion={initialRegion}
          routes={
            data?.ringRoutes?.map(ring => ({
              id: ring.id,
              color: ring.color,
              coords: ring.coords,
            })) || []
          } //
          showAllRoutes={true}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default BlockOverviewScreen;
