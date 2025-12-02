import { Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const MediaSummary: React.FC<{
  capturedMedia: any[];
  onAddMore: () => void;
}> = ({ capturedMedia, onAddMore }) => (
  <View className="mx-4 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
    <View className="flex-row items-center justify-between mb-2">
      <Text className="text-blue-800 font-semibold">Captured Media</Text>
      <Text className="text-blue-600 text-sm">
        {capturedMedia.length} items
      </Text>
    </View>
    <View className="flex-row justify-between">
      <View className="items-center">
        <View className="flex-row items-center">
          <Icon name="camera" size={16} color="#3B82F6" />
          <Text className="text-blue-700 font-bold ml-1">
            {capturedMedia.filter(m => m.type === 'photo').length}
          </Text>
        </View>
        <Text className="text-blue-600 text-xs">Photos</Text>
      </View>
      <View className="items-center">
        <View className="flex-row items-center">
          <Icon name="videocam" size={16} color="#3B82F6" />
          <Text className="text-blue-700 font-bold ml-1">
            {capturedMedia.filter(m => m.type === 'video').length}
          </Text>
        </View>
        <Text className="text-blue-600 text-xs">Videos</Text>
      </View>
      <TouchableOpacity className="items-center" onPress={onAddMore}>
        <View className="flex-row items-center">
          <Icon name="add-circle" size={16} color="#3B82F6" />
        </View>
        <Text className="text-blue-600 text-xs">Add More</Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default MediaSummary;
