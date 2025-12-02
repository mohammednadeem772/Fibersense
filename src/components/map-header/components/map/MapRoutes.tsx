// components/map/MapRoutes.tsx
import React from 'react';
import { Polyline } from 'react-native-maps';
import { MapRoute, MarkerRenderProps } from '../../types/map.types';
import { RouteMarker } from '../markers/RouteMarker';

interface MapRoutesProps {
  routes: MapRoute[];
  onMarkerPress: (routeId: number, index: number) => void;
  renderMarker?: (
    props: MarkerRenderProps,
    routeId: number,
    index: number,
  ) => React.ReactNode;
}

export const MapRoutes: React.FC<MapRoutesProps> = ({
  routes,
  onMarkerPress,
  renderMarker,
}) => {
  return (
    <>
      {routes
        .filter(route => route.isVisible !== false)
        .map(route => (
          <React.Fragment key={route.id}>
            {/* Route Line */}
            <Polyline
              coordinates={route.coords}
              strokeColor={route.color}
              strokeWidth={route.strokeWidth || 6}
              lineCap={route.lineCap || 'round'}
              lineJoin={route.lineJoin || 'round'}
            />

            {/* Route Markers */}
            {route.coords.map((coord, index) =>
              renderMarker ? (
                renderMarker(
                  {
                    coordinate: coord,
                    color: route.color,
                    title: coord.title,
                    description: coord.description,
                    isStation: coord.isStation,
                    isFirst: index === 0,
                    isLast: index === route.coords.length - 1,
                  },
                  route.id,
                  index,
                )
              ) : (
                <RouteMarker
                  key={`${route.id}-${index}`}
                  coordinate={coord}
                  color={route.color}
                  routeId={route.id}
                  index={index}
                  totalPoints={route.coords.length}
                  onPress={onMarkerPress}
                />
              ),
            )}
          </React.Fragment>
        ))}
    </>
  );
};

