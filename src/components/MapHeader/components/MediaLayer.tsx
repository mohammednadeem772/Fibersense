// components/MediaLayer.tsx
import React from 'react';
import { Marker } from 'react-native-maps';
import { View, Text } from 'react-native';
import { CapturedMedia } from '../types/map.types';

interface MediaLayerProps {
  capturedMedia: CapturedMedia[];
  onMediaPress?: (media: CapturedMedia) => void;
  renderMediaMarker?: (media: CapturedMedia, index: number) => React.ReactNode;
}

export const MediaLayer: React.FC<MediaLayerProps> = ({
  capturedMedia,
  onMediaPress,
  renderMediaMarker,
}) => {
  if (capturedMedia.length === 0) return null;

  return (
    <>
      {capturedMedia.map((media, index) => {
        if (renderMediaMarker) {
          return renderMediaMarker(media, index);
        }

        return (
          <Marker
            key={`media-${media.timestamp}-${index}`}
            coordinate={media.location}
            onPress={() => onMediaPress?.(media)}
            tracksViewChanges={false}
          >
            <View className="items-center justify-center">
              <View
                className={`w-10 h-10 rounded-full border-2 border-white items-center justify-center shadow-lg ${
                  media.type === 'photo' ? 'bg-blue-500' : 'bg-red-500'
                }`}
              >
                <Text className="text-white text-lg">
                  {media.type === 'photo' ? '📷' : '🎥'}
                </Text>
              </View>
              <View className="absolute -bottom-1 bg-black/80 px-2 py-1 rounded">
                <Text className="text-white text-xs font-bold">
                  {index + 1}
                </Text>
              </View>
              {media.title && (
                <View className="absolute -top-8 bg-black/80 px-2 py-1 rounded">
                  <Text className="text-white text-xs">{media.title}</Text>
                </View>
              )}
            </View>
          </Marker>
        );
      })}
    </>
  );
};