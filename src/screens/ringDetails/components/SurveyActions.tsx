import { Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const SurveyActions: React.FC<{
  capturedMediaCount: number;
  onCaptureDeviation: () => void;
  onAddBOQ: () => void;
}> = ({ capturedMediaCount, onCaptureDeviation, onAddBOQ }) => (
  <>
    <View className="px-4 mt-6 mb-2">
      <Text className="text-lg font-bold text-gray-900">Survey Actions</Text>
    </View>

    <View className="px-4 mb-4">
      <TouchableOpacity
        className="flex-row items-center justify-between p-4 bg-white border border-gray-200 rounded-xl mb-3"
        onPress={onCaptureDeviation}
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
            <Icon name="camera-outline" size={20} color="#3B82F6" />
          </View>
          <View className="ml-3">
            <Text className="text-gray-800 text-base font-medium">
              Capture Deviation
            </Text>
            <Text className="text-gray-500 text-xs">
              Take photos/videos with location data
            </Text>
          </View>
        </View>
        <View className="flex-row items-center">
          {capturedMediaCount > 0 && (
            <View className="bg-blue-500 rounded-full w-6 h-6 items-center justify-center mr-2">
              <Text className="text-white text-xs font-bold">
                {capturedMediaCount}
              </Text>
            </View>
          )}
          <Icon name="chevron-forward" size={20} color="#6B7280" />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        className="flex-row items-center justify-between p-4 bg-white border border-gray-200 rounded-xl mb-3"
        onPress={onAddBOQ}
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center">
            <Icon name="cube-outline" size={20} color="#8B5CF6" />
          </View>
          <View className="ml-3">
            <Text className="text-gray-800 text-base font-medium">
              Add BOQ Items
            </Text>
            <Text className="text-gray-500 text-xs">
              Bill of quantities and materials
            </Text>
          </View>
        </View>
        <Icon name="chevron-forward" size={20} color="#6B7280" />
      </TouchableOpacity>
    </View>
  </>
);

export default SurveyActions;
