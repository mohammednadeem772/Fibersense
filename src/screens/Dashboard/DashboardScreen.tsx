// screens/DashboardScreen.tsx
import React, { useEffect, useState } from 'react';
import { FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// import { useLiveLocation } from '../../hooks/useLiveLocation';
import { NavigationProps } from '../../types';
import { useAppDispatch, useAppSelector } from '../../redux/hook';
import { Block, DashboardData, SurveyorAssignment } from '../../interfaces';
import { fetchSurveyorAssignments } from '../../redux/slices/surveyorSlice';
import { DynamicCard } from '../../components/DynamicCard';
import StatsHeaderComponent from './components/StatsHeaderComponent';
import { getDashboardData } from '../../utils/helper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { CustomHeader } from '../../components/CustomHeader';
import { GPSMonitor } from '../../components/GPSLChecker/components/GPSMonitor';

const DashboardScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { assignments, loading, error } = useAppSelector(
    state => state.surveyor,
  );
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData>([]);

  useEffect(() => {
    console.log('Fetch Assignments');
    dispatch(fetchSurveyorAssignments());
  }, [dispatch]);

  useEffect(() => {
    setBlocks(assignments?.blocks ?? []);

    setDashboardData(
      getDashboardData((assignments ?? {}) as SurveyorAssignment),
    );
  }, [assignments]);

  const handleViewBlock = (block: Block) => {
    navigation.navigate('BlockOverview', { block });
  };

  const renderBlock = ({ item }: { item: Block }) => (
    <DynamicCard
      variant="view"
      data={{
        name: item.name,
        status: item.status,
        dueDate: item.assignedDate,
        gps: item.gps,
        distance: item.distance,
      }}
      onPress={() => handleViewBlock(item)}
      borderColor="border-gray-300"
    />
  );

  if (loading)
    return (
      <LoadingSpinner text="Loading assignments..." color="#000" size="large" />
    );
  if (error)
    return (
      <LoadingSpinner
        text="Failed to load assignments"
        color="#DC2626"
        size="large"
      />
    );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <GPSMonitor showWarning={false} checkInterval={5000} warningAutoHide={1000}>
        <CustomHeader
          title="Survey Progress Dashboard"
          showBackButton={false}
          headerStyle="minimal"
        />
        <FlatList
          data={blocks}
          renderItem={renderBlock}
          keyExtractor={item => item.id.toString()}
          className="bg-gray-50"
          contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 20 }}
          ListHeaderComponent={<StatsHeaderComponent stats={dashboardData} />}
          stickyHeaderIndices={[0]}
        />
      </GPSMonitor>
    </SafeAreaView>
  );
};

export default DashboardScreen;
