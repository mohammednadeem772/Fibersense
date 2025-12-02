import React from 'react';
import { Marker } from 'react-native-maps';

interface RouteMarkerProps {
  coordinate: {
    latitude: number;
    longitude: number;
    title?: string;
    description?: string;
    isStation?: boolean;
  };
  color: string;
  routeId: number;
  index: number;
  totalPoints: number;
  onPress: (routeId: number, index: number) => void;
}

export const RouteMarker: React.FC<RouteMarkerProps> = ({
  coordinate,
  color,
  routeId,
  index,
  totalPoints,
  onPress,
}) => {
  // Only show start and end markers
  const isStartMarker = index === 0;
  const isEndMarker = index === totalPoints - 1;

  // Don't render intermediate markers
  if (!isStartMarker && !isEndMarker) {
    return null;
  }

  const pinColor = isStartMarker ? '#00AA00' : isEndMarker ? '#FF0000' : color;
  const title = isStartMarker ? 'Start' : isEndMarker ? 'End' : coordinate.title || `Point ${index}`;

  return (
    <Marker
      coordinate={coordinate}
      title={title}
      description={coordinate.description}
      pinColor={pinColor}
      onPress={() => onPress(routeId, index)}
    />
  );
};
