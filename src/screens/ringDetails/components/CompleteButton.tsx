import { Text, View } from 'react-native';
import CustomButton from '../../../components/CustomButton';

const CompleteButton: React.FC<{
  isLoading: boolean;
  isTracking: boolean;
  onComplete: () => void;
}> = ({ isLoading, isTracking, onComplete }) => (
  <View className="px-4 mt-4">
    <CustomButton
      title={isLoading ? 'Processing...' : 'Complete Ring & Continue'}
      onPress={onComplete}
      disabled={isLoading || isTracking}
      buttonClassName="bg-black py-4 rounded-lg mb-4"
      textClassName="text-center text-base font-semibold text-white"
    />

    {(isLoading || isTracking) && (
      <Text className="text-center text-gray-500 text-sm mt-2">
        {isTracking
          ? 'Stop tracking first to complete ringData'
          : 'Saving ringData data...'}
      </Text>
    )}
  </View>
);

export default CompleteButton;
