import { Text, View } from 'react-native';
import { RingRoute } from '../../../interfaces';
import { DynamicCard } from '../../../components/DynamicCard';

const SurveySummary: React.FC<{
  ringData: RingRoute;
  gps: any;
  distance: any;
}> = ({ ringData, gps, distance }) => (
  <>
    <View className="px-4 mt-4 mb-2">
      <Text className="text-lg font-bold text-gray-900">Survey Summary</Text>
    </View>
    <DynamicCard
      variant="summary"
      data={{
        name: ringData?.name,
        status: ringData?.status || 'Not Started',
        totalGPs: ringData?.totalGPs,
        totalDistance: ringData?.totalDistance,
        images: ringData?.images,
        videos: ringData?.videos,
        boq: ringData?.boq,
        gps,
        distance,
        startDate: ringData?.startDate,
        lastUpdated: ringData?.lastUpdated,
      }}
    />
  </>
);

export default SurveySummary;
