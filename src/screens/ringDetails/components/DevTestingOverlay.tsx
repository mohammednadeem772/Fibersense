// components/DevTestingOverlay.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { GPSLocation } from '../../../components/GPSLChecker/hooks/useGPS';

interface DevTestingOverlayProps {
  isTracking: boolean;
  trackedPoints: GPSLocation[];
  currentLocation: GPSLocation | null;
  totalDistance: number;
  trackingStats: any;
  isFollowing: boolean;
}

const DevTestingOverlay: React.FC<DevTestingOverlayProps> = ({
  isTracking,
  trackedPoints,
  currentLocation,
  totalDistance,
  trackingStats,
  isFollowing,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);

  // Only show in development mode
  if (!__DEV__) return null;

  return (
    <>
      {/* Floating Dev Button */}
      <TouchableOpacity
        onPress={() => setIsVisible(true)}
        style={{
          position: 'absolute',
          bottom: 96,
          right: 16,
          backgroundColor: '#9333EA',
          borderRadius: 9999,
          padding: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 10,
          zIndex: 9999,
        }}
      >
        <Icon name="bug" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Debug Modal */}
      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#111827',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
              elevation: 20,
              maxHeight: '80%',
            }}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 16,
                borderBottomWidth: 1,
                borderBottomColor: '#374151',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="bug" size={24} color="#A855F7" />
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                    fontSize: 18,
                    marginLeft: 8,
                  }}
                >
                  Dev Testing Mode
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setIsMinimized(!isMinimized)}
                  style={{
                    backgroundColor: '#374151',
                    borderRadius: 9999,
                    padding: 8,
                  }}
                >
                  <Icon
                    name={isMinimized ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setIsVisible(false)}
                  style={{
                    backgroundColor: '#374151',
                    borderRadius: 9999,
                    padding: 8,
                  }}
                >
                  <Icon name="close" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>

            {!isMinimized && (
              <ScrollView style={{ padding: 16, maxHeight: 500 }}>
                {/* Status Badge */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 16,
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 4,
                      borderRadius: 9999,
                      backgroundColor: isTracking ? '#10B981' : '#EF4444',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                        fontSize: 12,
                      }}
                    >
                      {isTracking ? '🟢 TRACKING ACTIVE' : '🔴 TRACKING OFF'}
                    </Text>
                  </View>
                  <View
                    style={{
                      marginLeft: 8,
                      paddingHorizontal: 12,
                      paddingVertical: 4,
                      borderRadius: 9999,
                      backgroundColor: isFollowing ? '#3B82F6' : '#6B7280',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                        fontSize: 12,
                      }}
                    >
                      {isFollowing ? '👁️ FOLLOWING' : '👁️‍🗨️ NOT FOLLOWING'}
                    </Text>
                  </View>
                </View>

                {/* Stats Grid */}
                <View
                  style={{
                    backgroundColor: '#1F2937',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 16,
                  }}
                >
                  <Text
                    style={{
                      color: '#A855F7',
                      fontWeight: 'bold',
                      marginBottom: 12,
                      fontSize: 14,
                    }}
                  >
                    📊 TRACKING STATS
                  </Text>
                  <DebugRow
                    label="Points Captured"
                    value={trackedPoints.length.toString()}
                  />
                  <DebugRow
                    label="Total Distance"
                    value={`${(totalDistance / 1000).toFixed(3)} km`}
                  />
                  <DebugRow
                    label="Duration"
                    value={`${trackingStats.duration || 0}s`}
                  />
                  <DebugRow
                    label="Avg Accuracy"
                    value={`±${
                      trackingStats.averageAccuracy?.toFixed(1) || 0
                    }m`}
                  />
                  <DebugRow
                    label="Status"
                    value={trackingStats.status || 'idle'}
                  />
                </View>

                {/* Current Location */}
                {currentLocation && (
                  <View
                    style={{
                      backgroundColor: '#1F2937',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: '#3B82F6',
                        fontWeight: 'bold',
                        marginBottom: 12,
                        fontSize: 14,
                      }}
                    >
                      📍 CURRENT LOCATION
                    </Text>
                    <DebugRow
                      label="Latitude"
                      value={currentLocation.latitude.toFixed(8)}
                      mono
                    />
                    <DebugRow
                      label="Longitude"
                      value={currentLocation.longitude.toFixed(8)}
                      mono
                    />
                    <DebugRow
                      label="Accuracy"
                      value={`±${currentLocation.accuracy?.toFixed(1) || '?'}m`}
                    />
                    <DebugRow
                      label="Timestamp"
                      value={new Date(
                        currentLocation.timestamp,
                      ).toLocaleTimeString()}
                    />
                  </View>
                )}

                {/* Last 5 Points */}
                {trackedPoints.length > 0 && (
                  <View
                    style={{
                      backgroundColor: '#1F2937',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: '#10B981',
                        fontWeight: 'bold',
                        marginBottom: 12,
                        fontSize: 14,
                      }}
                    >
                      📌 LAST 5 POINTS
                    </Text>
                    {trackedPoints
                      .slice(-5)
                      .reverse()
                      .map((point, index) => (
                        <View
                          key={index}
                          style={{
                            backgroundColor: '#374151',
                            borderRadius: 8,
                            padding: 12,
                            marginBottom: 8,
                          }}
                        >
                          <Text
                            style={{
                              color: '#D1D5DB',
                              fontSize: 12,
                              fontFamily: 'monospace',
                            }}
                          >
                            #{trackedPoints.length - index}:{' '}
                            {point.latitude.toFixed(6)},{' '}
                            {point.longitude.toFixed(6)}
                          </Text>
                          <Text
                            style={{
                              color: '#9CA3AF',
                              fontSize: 12,
                              marginTop: 4,
                            }}
                          >
                            Acc: ±{point.accuracy?.toFixed(1)}m •{' '}
                            {new Date(point.timestamp).toLocaleTimeString()}
                          </Text>
                        </View>
                      ))}
                  </View>
                )}

                {/* Distance Between Points */}
                {trackedPoints.length > 1 && (
                  <View
                    style={{
                      backgroundColor: '#1F2937',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: '#FBBF24',
                        fontWeight: 'bold',
                        marginBottom: 12,
                        fontSize: 14,
                      }}
                    >
                      📏 DISTANCE ANALYSIS
                    </Text>
                    {trackedPoints.slice(-5).map((point, index, arr) => {
                      if (index === 0) return null;
                      const prev = arr[index - 1];
                      const dist = calculateDistance(prev, point);
                      return (
                        <DebugRow
                          key={index}
                          label={`Point ${
                            trackedPoints.length - arr.length + index
                          } → ${trackedPoints.length - arr.length + index + 1}`}
                          value={`${dist.toFixed(2)}m`}
                        />
                      );
                    })}
                  </View>
                )}

                {/* Warnings */}
                {!isTracking && (
                  <View
                    style={{
                      backgroundColor: 'rgba(251, 191, 36, 0.2)',
                      borderWidth: 1,
                      borderColor: '#FBBF24',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: '#FBBF24',
                        fontWeight: 'bold',
                        marginBottom: 8,
                      }}
                    >
                      ⚠️ Tracking Not Active
                    </Text>
                    <Text style={{ color: '#FDE68A', fontSize: 14 }}>
                      Tap "Start Live Tracking" to begin capturing points
                    </Text>
                  </View>
                )}

                {trackedPoints.length === 0 && isTracking && (
                  <View
                    style={{
                      backgroundColor: 'rgba(59, 130, 246, 0.2)',
                      borderWidth: 1,
                      borderColor: '#3B82F6',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: '#3B82F6',
                        fontWeight: 'bold',
                        marginBottom: 8,
                      }}
                    >
                      🛰️ Waiting for GPS
                    </Text>
                    <Text style={{ color: '#BFDBFE', fontSize: 14 }}>
                      First point not captured yet. Wait a few seconds...
                    </Text>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

// Helper component for debug rows
const DebugRow: React.FC<{
  label: string;
  value: string;
  mono?: boolean;
}> = ({ label, value, mono = false }) => (
  <View
    style={{
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 4,
    }}
  >
    <Text style={{ color: '#9CA3AF', fontSize: 12 }}>{label}:</Text>
    <Text
      style={{
        color: '#D1D5DB',
        fontSize: 12,
        fontWeight: '600',
        fontFamily: mono ? 'monospace' : undefined,
      }}
    >
      {value}
    </Text>
  </View>
);

// Helper function
const calculateDistance = (
  coord1: GPSLocation,
  coord2: GPSLocation,
): number => {
  const R = 6371e3;
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default DevTestingOverlay;
