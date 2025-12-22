import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, ListRenderItem, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NavigationProps } from '../types';
import { DynamicCard } from '../components/DynamicCard';
import { CustomHeader } from '../components/CustomHeader';
import { useInitialLocation } from '../hooks/useInitialLocation';
import { Block, RingRoute } from '../interfaces';
import { useAppDispatch, useAppSelector } from '../redux/hook';
import { fetchBlockById } from '../redux/slices/blocksSlice';
import { fetchRingRoutesByIds } from '../redux/slices/ringRoutesSlice';
import { sampleCoordinates } from '../components/MapHeader/utils/map.utils';
import LoadingSpinner from '../components/LoadingSpinner';
import { MAP_DIMENSIONS, MapHeader, MapRoute } from '../components/MapHeader';
import { GPSMonitor } from '../components/GPSLChecker/components/GPSMonitor';

const HEADER_HEIGHT = MAP_DIMENSIONS.defaultHeight + 16;

const BlockOverviewScreen: React.FC<NavigationProps> = ({
  navigation,
  route,
}) => {
  const { initialRegion, loading: locationLoading } = useInitialLocation();
  const dispatch = useAppDispatch();
  const { blocks, loading, error } = useAppSelector(state => state.blocks);

  const [blockData, setBlockData] = useState<Block | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Function to load block data
  const loadBlockData = useCallback(async () => {
    const block = route?.params?.block;
    if (block?.id) {
      console.log('📦 Fetching block:', block.id);
      try {
        await dispatch(fetchBlockById(block.id)).unwrap();
      } catch (err) {
        console.error('Failed to fetch block:', err);
      }
    }
  }, [dispatch, route?.params?.block]);

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('🔄 Screen focused, reloading data...');
      loadBlockData();
    }, [loadBlockData])
  );

  // Pull to refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBlockData();
    setRefreshing(false);
  }, [loadBlockData]);

  useEffect(() => {
    // If your API returns a single block object
    if (blocks) {
      setBlockData(blocks);
      console.log('📦 Block data loaded:', blocks.name, blocks?.ringRoutes);

      // If block includes ringRoutes with IDs, fetch full ring route details
      const ids =
        blocks?.ringRoutes?.map((r: any) => r?.id).filter((id: any) => !!id) ||
        [];
      console.log('ids', ids);

      if (ids.length > 0) {
        // dispatch thunk and merge returned routes into blockData
        dispatch(fetchRingRoutesByIds(ids))
          .unwrap()
          .then((fetchedRoutes: any[]) => {
            console.log("action-fetchRingRoutesByIds2", fetchedRoutes);
            setBlockData(prev => ({
              ...(prev as Block),
              ringRoutes: fetchedRoutes,
            }));
            console.log('📍 Fetched ring routes:', fetchedRoutes.length);
          })
          .catch(err => {
            console.warn('Failed to fetch ring routes by ids', err);
          });
      }
    }
  }, [blocks, dispatch]);

  // Convert ring routes to map routes
  const mapRoutes = useMemo(() => {
    const routes = blockData?.ringRoutes;
    console.log('fetchRingRoutesByIds', routes);

    if (!routes || routes.length === 0) return [];

    return routes.map(ring => {
      const raw =
        ring.coords?.map((coord: any) => ({
          latitude: coord.latitude,
          longitude: coord.longitude,
          title: coord.title,
          description: coord.description,
        })) ?? [];

      const coords = raw.length > 800 ? sampleCoordinates(raw, 600) : raw;

      return {
        id: ring.id,
        coords,
        color: ring.color || '#3B82F6',
        strokeWidth: 6,
        isVisible: true,
        name: ring.name,
        status: ring.status,
        totalGPs: ring.totalGPs,
        totalDistance: ring.totalDistance,
        raw: ring,
      };
    });
  }, [blockData?.ringRoutes]) as MapRoute[];

  // Handle ring card press
  const handleRingPress = useCallback(
    (ring: RingRoute) => {
      console.log('📍 Opening ring:', ring.name);
      navigation.navigate('RingDetail', { ring, block: blockData || null });
    },
    [navigation, blockData],
  );

  // Render ring route card
  const renderRing: ListRenderItem<RingRoute> = useCallback(
    ({ item }) => {
      const status = item.status ?? 'Not Started';

      return (
        <DynamicCard
          variant="route"
          data={{
            name: item.name,
            status: status,
            totalGPs: item.totalGPs,
            totalDistance: item.totalDistance,
            distanceCovered: item.distanceCovered,
            images: item.images,
            videos: item.videos,
            boq: item.boq,
          }}
          onPress={() => handleRingPress(item)}
        />
      );
    },
    [handleRingPress],
  );

  // List header component
  const ListHeader = useCallback(() => {
    if (!blockData) return null;

    return (
      <>
        <View className="mt-8">
          <DynamicCard
            variant="info"
            data={{
              name: blockData.name || 'Unknown Block',
              status: blockData.status || 'Not Started',
              dueDate: blockData.assignedDate || 'N/A',
              gps: blockData.gps || { completed: 0, total: 0 },
              distance: blockData.distance || { covered: 0, total: 0 },
            }}
            borderColor="border-blue-300"
          />
        </View>
        <View className="px-4">
          <Text className="text-lg font-bold text-gray-900">Survey Routes</Text>
        </View>
      </>
    );
  }, [blockData]);

  // Key extractor
  const keyExtractor = useCallback((item: RingRoute) => `ring-${item.id}`, []);

  // Loading state (only show on initial load, not on refresh)
  if ((!blockData || loading || !initialRegion || locationLoading) && !refreshing) {
    return (
      <LoadingSpinner text="Loading block data..." color="#000" size="large" />
    );
  }

  // Error state
  if (error && !blockData) {
    return (
      <LoadingSpinner
        text="Error loading block data..."
        color="#DC2626"
        size="large"
      />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <GPSMonitor showWarning={false}>
        <View className="absolute top-0 left-0 right-0 p-2 bg-white z-10">
          <CustomHeader
            title="Block Overview"
            showBackButton={true}
            headerStyle="minimal"
          />
          <MapHeader
            initialRegion={initialRegion}
            routes={mapRoutes}
            onRoutePress={pressedRoute => {
              const ring = pressedRoute?.raw ?? pressedRoute;
              navigation.navigate('RingDetail', { ring, block: blockData });
            }}
            showsUserLocation={true}
            showsMyLocationButton={true}
            showAllRoutes={true}
            controls={{
              showZoom: true,
              showFit: true,
              showReset: true,
              showFullScreen: false,
              position: 'top-right',
            }}
            autoFitRoutes={true}
            fitOnRoutesChange={true}
          />
        </View>

        {/* Ring Routes List */}
        <FlatList
          data={blockData?.ringRoutes || []}
          renderItem={renderRing}
          keyExtractor={keyExtractor}
          className="bg-gray-50 p-2 mt-6"
          ListHeaderComponent={ListHeader}
          ListHeaderComponentStyle={{ marginTop: HEADER_HEIGHT }}
          showsVerticalScrollIndicator={true}
          contentContainerStyle={{ paddingBottom: 20 }}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#3B82F6']}
              tintColor="#3B82F6"
              progressViewOffset={HEADER_HEIGHT}
            />
          }
        />
      </GPSMonitor>
    </SafeAreaView>
  );
};

export default BlockOverviewScreen;