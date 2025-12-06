// components/MapRoutes.tsx
import React, { useMemo } from 'react';
import { Polyline, Marker } from 'react-native-maps';
import { View, Text } from 'react-native';
import { MapRoute } from '../types/map.types';
import { sampleCoordinates } from '../utils/map.utils';

interface MapRoutesProps {
  routes: MapRoute[];
  onMarkerPress?: (routeId: number, index: number) => void;
  onRoutePress?: (route: MapRoute) => void;
}

export const MapRoutes: React.FC<MapRoutesProps> = ({
  routes,
  onMarkerPress,
  onRoutePress,
}) => {
  // Memoize route rendering for performance
  const renderedRoutes = useMemo(() => {
    return routes
      .filter(route => route.isVisible !== false)
      .map(route => {
        // Sample coordinates for performance if route is large
        const coords = sampleCoordinates(route.coords);

        return (
          <React.Fragment key={route.id}>
            {/* Route Polyline */}
            <Polyline
              coordinates={coords}
              strokeColor={route.color}
              strokeWidth={route.strokeWidth || 6}
              lineCap={route.lineCap || 'round'}
              lineJoin={route.lineJoin || 'round'}
              tappable={!!onRoutePress}
              onPress={() => onRoutePress?.(route)}
            />

            {/* Start Marker */}
            {route.coords.length > 0 && (
              <Marker
                coordinate={route.coords[0]}
                title={route.coords[0].title || 'Start'}
                description={route.coords[0].description}
                onPress={() => onMarkerPress?.(route.id, 0)}
                tracksViewChanges={false}
              >
                <View className="items-center">
                  <View
                    className="border-2 border-white shadow-lg"
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: route.color || '#3B82F6',
                    }}
                  />
                  <View className="mt-1 bg-black/70 px-2 py-0.5 rounded">
                    <Text className="text-white text-xs font-bold">Start</Text>
                  </View>
                </View>
              </Marker>
            )}

            {/* End Marker (only if more than 1 point) */}
            {route.coords.length > 1 && (
              <Marker
                coordinate={route.coords[route.coords.length - 1]}
                title={route.coords[route.coords.length - 1].title || 'End'}
                description={route.coords[route.coords.length - 1].description}
                onPress={() =>
                  onMarkerPress?.(route.id, route.coords.length - 1)
                }
                tracksViewChanges={false}
              >
                <View className="items-center">
                  <View
                    className="border-2 border-white shadow-lg"
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: route.color || '#EF4444',
                    }}
                  />
                  <View className="mt-1 bg-black/70 px-2 py-0.5 rounded">
                    <Text className="text-white text-xs font-bold">End</Text>
                  </View>
                </View>
              </Marker>
            )}
          </React.Fragment>
        );
      });
  }, [routes, onMarkerPress, onRoutePress]);

  return <>{renderedRoutes}</>;
};
