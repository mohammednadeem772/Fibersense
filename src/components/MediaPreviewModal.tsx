import React from 'react';
import { Modal, View, Text, TouchableOpacity, Image } from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/Ionicons';
import { MediaItem } from '../hooks/useMediaManagement';

interface MediaPreviewModalProps {
  visible: boolean;
  media: MediaItem | null;
  onClose: () => void;
  onDelete: (media: MediaItem) => void;
}

export const MediaPreviewModal: React.FC<MediaPreviewModalProps> = ({
  visible,
  media,
  onClose,
  onDelete,
}) => {
  if (!media) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/95 justify-center items-center">
        <TouchableOpacity
          className="absolute top-12 right-6 z-10 bg-black/50 rounded-full p-2"
          onPress={onClose}
        >
          <Icon name="close" size={28} color="white" />
        </TouchableOpacity>

        <View className="w-full px-6">
          <View className="bg-black rounded-2xl overflow-hidden">
            {media.type === 'photo' ? (
              <View className="relative">
                <Image
                  source={{ uri: media.uri }}
                  style={{ width: '100%', height: 400 }}
                  resizeMode="contain"
                />
                <LocationOverlay
                  location={media.location}
                  title="LOCATION DATA"
                />
              </View>
            ) : (
              <View className="relative">
                <Video
                  source={{ uri: media.uri }}
                  style={{ width: '100%', height: 400 }}
                  resizeMode="contain"
                  controls={true}
                  paused={false}
                />
                <LocationOverlay
                  location={media.location}
                  title="VIDEO LOCATION DATA"
                  videoLocations={media.videoLocations}
                />
              </View>
            )}
          </View>

          <MediaInfo media={media} />

          <TouchableOpacity
            className="bg-red-600 rounded-lg py-4 mt-4 items-center"
            onPress={() => onDelete(media)}
          >
            <View className="flex-row items-center">
              <Icon name="trash-outline" size={20} color="white" />
              <Text className="text-white text-lg font-semibold ml-2">
                Delete Media
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const LocationOverlay: React.FC<{
  location: { latitude: number; longitude: number };
  title: string;
  videoLocations?: Array<{
    latitude: number;
    longitude: number;
    timestamp: number;
  }>;
}> = ({ location, title, videoLocations }) => (
  <View className="absolute bottom-3 left-3 right-3 bg-black/80 rounded-lg p-3">
    <View className="flex-row items-center mb-2">
      <Icon name="location" size={16} color="#10B981" />
      <Text className="text-white text-xs font-semibold ml-2">{title}</Text>
    </View>
    <View className="flex-row justify-between">
      <View>
        <Text className="text-gray-400 text-xs">
          {videoLocations ? 'Start Lat' : 'Latitude'}
        </Text>
        <Text className="text-white text-sm font-mono">
          {location.latitude.toFixed(5)}
        </Text>
      </View>
      <View>
        <Text className="text-gray-400 text-xs">
          {videoLocations ? 'Start Lng' : 'Longitude'}
        </Text>
        <Text className="text-white text-sm font-mono">
          {location.longitude.toFixed(5)}
        </Text>
      </View>
    </View>
    {videoLocations && (
      <View className="mt-2">
        <Text className="text-gray-400 text-xs">Locations Tracked</Text>
        <Text className="text-white text-sm font-mono">
          {videoLocations.length} points
        </Text>
        <Text className="text-gray-400 text-xs mt-1">Duration</Text>
        <Text className="text-white text-sm font-mono">
          {Math.round(
            (videoLocations[videoLocations.length - 1].timestamp -
              videoLocations[0].timestamp) /
              1000,
          )}
          s
        </Text>
      </View>
    )}
  </View>
);

const MediaInfo: React.FC<{ media: MediaItem }> = ({ media }) => (
  <View className="bg-white/10 rounded-lg p-4 mt-4">
    <Text className="text-white text-center text-sm">
      Captured: {new Date(media.timestamp).toLocaleString()}
    </Text>
    <Text className="text-gray-300 text-center text-xs mt-1">
      Type: {media.type.toUpperCase()}
    </Text>
    {media.title && (
      <Text className="text-white text-center text-sm mt-1">
        Title: {media.title}
      </Text>
    )}
  </View>
);
