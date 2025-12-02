import React, { useCallback } from 'react';
import { Marker, Circle } from 'react-native-maps';
import { CapturedMedia } from '../../types/map.types';

interface MediaLayerProps {
  capturedMedia?: CapturedMedia[];
  onMediaPress?: (media: CapturedMedia) => void;
  renderMediaMarker?: (
    media: CapturedMedia,
    index: number,
  ) => React.ReactNode;
}

/**
 * MediaLayer - Renders captured media markers on the map
 * Displays photos, videos, and other media captured at specific locations
 */
export const MediaLayer: React.FC<MediaLayerProps> = ({
  capturedMedia = [],
  onMediaPress,
  renderMediaMarker,
}) => {
  const handleMediaMarkerPress = useCallback(
    (media: CapturedMedia) => {
      onMediaPress?.(media);
    },
    [onMediaPress],
  );

  if (capturedMedia.length === 0) {
    return null;
  }

  return (
    <>
      {capturedMedia.map((media, index) => {
        if (!media.coordinate) {
          return null;
        }

        return (
          <React.Fragment key={`${media.id}-${index}`}>
            {renderMediaMarker ? (
              renderMediaMarker(media, index)
            ) : (
              <>
                {/* Accuracy Circle */}
                {media.accuracy && (
                  <Circle
                    center={media.coordinate}
                    radius={media.accuracy}
                    fillColor="rgba(168, 85, 247, 0.05)"
                    strokeColor="rgba(168, 85, 247, 0.3)"
                    strokeWidth={1}
                  />
                )}

                {/* Media Marker */}
                <Marker
                  coordinate={media.coordinate}
                  title={media.title || `Media ${index + 1}`}
                  description={media.type}
                  pinColor="#a855f7"
                  onPress={() => handleMediaMarkerPress(media)}
                />
              </>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};
