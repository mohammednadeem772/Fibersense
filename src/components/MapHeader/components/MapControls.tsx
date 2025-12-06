// components/MapControls.tsx
import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Icon from 'react-native-vector-icons/Ionicons';
import { MapControls as MapControlsType, LiveTrackingConfig, CapturedMedia } from '../types/map.types';

interface MapControlsProps {
  controls: MapControlsType;
  showControls: boolean;
  zoomLevel: number;
  minZoomLevel: number;
  maxZoomLevel: number;
  isFullScreen: boolean;
  liveTracking?: LiveTrackingConfig;
  capturedMedia: CapturedMedia[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitAll: () => void;
  onFitRoutes: () => void;
  onReset: () => void;
  onGoToCurrentLocation: () => void;
  onFitMedia: () => void;
  onFitLiveTrack: () => void;
  onToggleFullScreen: () => void;
  renderCustomControls?: () => React.ReactNode;
}

export const MapControls: React.FC<MapControlsProps> = ({
  controls,
  showControls,
  zoomLevel,
  minZoomLevel,
  maxZoomLevel,
  isFullScreen,
  liveTracking,
  capturedMedia,
  onZoomIn,
  onZoomOut,
  onFitAll,
  onFitRoutes,
  onReset,
  onGoToCurrentLocation,
  onFitMedia,
  onFitLiveTrack,
  onToggleFullScreen,
  renderCustomControls,
}) => {
  if (!showControls) return null;

  const getPositionClass = () => {
    switch (controls.position) {
      case 'top-left':
        return 'top-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      default:
        return 'top-4 right-4';
    }
  };

  return (
    <View className={`absolute ${getPositionClass()} z-20`} style={{ maxHeight: '80%' }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', gap: 8 }}
      >
        {/* Custom Controls */}
        {renderCustomControls?.()}

        {/* Full Screen Toggle */}
        {controls.showFullScreen && (
          <TouchableOpacity
            className="w-10 h-10 bg-white rounded-lg items-center justify-center shadow-lg border border-gray-200"
            onPress={onToggleFullScreen}
          >
            <Icon
              name={isFullScreen ? 'contract-outline' : 'scan-outline'}
              size={20}
              color="#000"
            />
          </TouchableOpacity>
        )}

        {/* Zoom Controls */}
        {controls.showZoom && (
          <View className="bg-white rounded-lg shadow-lg p-1 border border-gray-200">
            <TouchableOpacity
              className={`w-10 h-10 bg-white rounded-md items-center justify-center ${
                zoomLevel >= maxZoomLevel ? 'opacity-50' : ''
              }`}
              onPress={onZoomIn}
              disabled={zoomLevel >= maxZoomLevel}
            >
              <Text className="text-lg font-bold text-gray-700">+</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`w-10 h-10 bg-white rounded-md items-center justify-center mt-1 ${
                zoomLevel <= minZoomLevel ? 'opacity-50' : ''
              }`}
              onPress={onZoomOut}
              disabled={zoomLevel <= minZoomLevel}
            >
              <Text className="text-lg font-bold text-gray-700">-</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Action Controls */}
        <View className="flex flex-col gap-2">
          {/* Fit All */}
          <TouchableOpacity
            className="w-10 h-10 bg-purple-500 rounded-lg items-center justify-center shadow-lg"
            onPress={onFitAll}
          >
            <Text className="text-xs font-bold text-white">🌍</Text>
          </TouchableOpacity>

          {/* Fit Routes */}
          {controls.showFit && (
            <TouchableOpacity
              className="w-10 h-10 bg-blue-500 rounded-lg items-center justify-center shadow-lg"
              onPress={onFitRoutes}
            >
              <Text className="text-xs font-bold text-white">Fit</Text>
            </TouchableOpacity>
          )}

          {/* Reset View */}
          {controls.showReset && (
            <TouchableOpacity
              className="w-10 h-10 bg-blue-500 rounded-lg items-center justify-center shadow-lg"
              onPress={onReset}
            >
              <Text className="text-xs font-bold text-white">⟲</Text>
            </TouchableOpacity>
          )}

          {/* Current Location */}
          {controls.showCurrentLocation && (
            <TouchableOpacity
              className="w-10 h-10 bg-blue-500 rounded-lg items-center justify-center shadow-lg"
              onPress={onGoToCurrentLocation}
            >
              <Text className="text-xs font-bold text-white">📍</Text>
            </TouchableOpacity>
          )}

          {/* Fit Media */}
          {capturedMedia.length > 0 && (
            <TouchableOpacity
              className="w-10 h-10 bg-purple-500 rounded-lg items-center justify-center shadow-lg"
              onPress={onFitMedia}
            >
              <Text className="text-xs font-bold text-white">📷</Text>
            </TouchableOpacity>
          )}

          {/* Live Tracking Controls */}
          {controls.showLiveTracking && liveTracking && (
            <>
              <TouchableOpacity
                className={`w-10 h-10 rounded-lg items-center justify-center shadow-lg ${
                  liveTracking.isTracking ? 'bg-red-500' : 'bg-green-500'
                }`}
                onPress={
                  liveTracking.isTracking
                    ? liveTracking.onStopTracking
                    : liveTracking.onStartTracking
                }
              >
                <Text className="text-xs font-bold text-white">
                  {liveTracking.isTracking ? '⏹' : '▶'}
                </Text>
              </TouchableOpacity>

              {liveTracking.isTracking && (
                <>
                  <TouchableOpacity
                    className={`w-10 h-10 rounded-lg items-center justify-center shadow-lg ${
                      liveTracking.isFollowing ? 'bg-blue-500' : 'bg-gray-500'
                    }`}
                    onPress={liveTracking.onToggleFollow}
                  >
                    <Text className="text-xs font-bold text-white">
                      {liveTracking.isFollowing ? '🔒' : '🔓'}
                    </Text>
                  </TouchableOpacity>

                  {liveTracking.trackedPoints && liveTracking.trackedPoints.length > 0 && (
                    <TouchableOpacity
                      className="w-10 h-10 bg-green-500 rounded-lg items-center justify-center shadow-lg"
                      onPress={onFitLiveTrack}
                    >
                      <Text className="text-xs font-bold text-white">📈</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

interface ControlsToggleProps {
  onPress: () => void;
}

export const ControlsToggle: React.FC<ControlsToggleProps> = ({ onPress }) => (
  <TouchableOpacity
    className="absolute bottom-4 left-4 w-10 h-10 bg-white rounded-lg items-center justify-center shadow-lg border border-gray-200 z-20"
    onPress={onPress}
  >
    <Text className="text-sm">⚙️</Text>
  </TouchableOpacity>
);

interface ZoomIndicatorProps {
  show: boolean;
  zoomLevel: number;
}

export const ZoomIndicator: React.FC<ZoomIndicatorProps> = ({ show, zoomLevel }) => {
  if (!show) return null;

  return (
    <View className="absolute bottom-4 right-4 bg-white/90 px-2 py-1 rounded z-10">
      <Text className="text-xs text-gray-700 font-medium">
        Zoom: {zoomLevel.toFixed(1)}
      </Text>
    </View>
  );
};