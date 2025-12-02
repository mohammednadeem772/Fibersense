import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const LiveTrackingControls: React.FC<{
  isTracking: boolean;
  isFollowing: boolean;
  isLoading: boolean;
  updateInterval: number;
  onStartTracking: () => void;
  onStopTracking: () => void;
  onToggleFollow: () => void;
}> = ({
  isTracking,
  isFollowing,
  isLoading,
  updateInterval,
  onStartTracking,
  onStopTracking,
  onToggleFollow,
}) => (
  <>
    <View className="px-4 mt-6 mb-2">
      <View className="flex-row justify-between items-center">
        <Text className="text-lg font-bold text-gray-900">Live Tracking</Text>
        {isTracking && (
          <Text className="text-sm text-green-600">
            Update: {updateInterval}ms
          </Text>
        )}
      </View>
    </View>

    <View className="px-4 mb-4">
      <TouchableOpacity
        className={`flex-row items-center justify-between p-4 border rounded-xl mb-3 ${
          isTracking
            ? 'bg-red-50 border-red-200'
            : 'bg-green-50 border-green-200'
        }`}
        onPress={isTracking ? onStopTracking : onStartTracking}
        disabled={isLoading}
      >
        <View className="flex-row items-center">
          {isLoading ? (
            <ActivityIndicator
              size="small"
              color={isTracking ? '#EF4444' : '#10B981'}
            />
          ) : (
            <View
              className={`w-10 h-10 rounded-full items-center justify-center ${
                isTracking ? 'bg-red-100' : 'bg-green-100'
              }`}
            >
              <Icon
                name={
                  isTracking ? 'stop-circle-outline' : 'play-circle-outline'
                }
                size={20}
                color={isTracking ? '#EF4444' : '#10B981'}
              />
            </View>
          )}
          <Text
            className={`ml-3 text-base font-medium ${
              isTracking ? 'text-red-800' : 'text-green-800'
            }`}
          >
            {isTracking ? 'Stop Live Tracking' : 'Start Live Tracking'}
          </Text>
        </View>
        <View
          className={`w-3 h-3 rounded-full ${
            isTracking ? 'bg-red-500' : 'bg-gray-300'
          }`}
        />
      </TouchableOpacity>

      {isTracking && (
        <TouchableOpacity
          className={`flex-row items-center justify-between p-4 border rounded-xl mb-3 ${
            isFollowing
              ? 'bg-blue-50 border-blue-200'
              : 'bg-gray-50 border-gray-200'
          }`}
          onPress={onToggleFollow}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
              <Icon
                name={isFollowing ? 'lock-closed-outline' : 'lock-open-outline'}
                size={20}
                color="#3B82F6"
              />
            </View>
            <Text className="ml-3 text-blue-800 text-base font-medium">
              {isFollowing ? 'Following Location' : 'Enable Follow Mode'}
            </Text>
          </View>
          <Icon
            name={isFollowing ? 'checkmark-circle' : 'ellipse-outline'}
            size={20}
            color="#3B82F6"
          />
        </TouchableOpacity>
      )}
    </View>
  </>
);

export default LiveTrackingControls;
