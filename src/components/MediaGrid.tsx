import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { MediaItem } from '../hooks/useMediaManagement';

interface MediaGridProps {
  media: MediaItem[];
  onMediaPress: (media: MediaItem) => void;
  onClearAll: () => void;
}

export const MediaGrid: React.FC<MediaGridProps> = ({
  media,
  onMediaPress,
  onClearAll,
}) => {
  if (media.length === 0) return null;

  return (
    <View className="mb-6">
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-lg font-bold text-black">
          Captured Media ({media.length})
        </Text>
        <TouchableOpacity onPress={onClearAll}>
          <Text className="text-red-500 text-sm font-medium">Clear All</Text>
        </TouchableOpacity>
      </View>
      <View className="flex-row flex-wrap -mr-2">
        {media.map((item, index) => (
          <MediaThumbnail
            key={`${item.timestamp}-${index}`}
            media={item}
            index={index}
            onPress={() => onMediaPress(item)}
          />
        ))}
      </View>
    </View>
  );
};

const MediaThumbnail: React.FC<{
  media: MediaItem;
  index: number;
  onPress: () => void;
}> = ({ media, index, onPress }) => (
  <TouchableOpacity
    className="w-[48%] mr-[4%] mb-4 bg-gray-100 rounded-lg overflow-hidden border border-gray-200"
    style={{ aspectRatio: 1 }}
    onPress={onPress}
  >
    {media.type === 'photo' ? (
      <Image
        source={{ uri: media.uri }}
        className="w-full h-full"
        resizeMode="cover"
      />
    ) : (
      <View className="w-full h-full bg-gray-800 items-center justify-center">
        <Icon name="play-circle" size={48} color="white" />
        <Text className="text-white text-xs mt-2 font-semibold">VIDEO</Text>
      </View>
    )}

    {/* Location Overlay on Thumbnail */}
    <View className="absolute bottom-0 left-0 right-0 bg-black/80 p-2">
      <Text className="text-white text-[10px] font-mono">
        {media.location.latitude.toFixed(5)}
      </Text>
      <Text className="text-white text-[10px] font-mono">
        {media.location.longitude.toFixed(5)}
      </Text>
    </View>

    {/* Media Type Badge */}
    <View className="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded">
      <Text className="text-white text-[10px] font-bold">
        {media.type.toUpperCase()}
      </Text>
    </View>

    {/* Index Badge */}
    <View className="absolute top-2 left-2 bg-blue-600 w-6 h-6 rounded-full items-center justify-center">
      <Text className="text-white text-xs font-bold">{index + 1}</Text>
    </View>
  </TouchableOpacity>
);
