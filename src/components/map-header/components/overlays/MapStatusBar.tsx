import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MapStatusBarProps {
  statusMessage: string;
  liveTracking?: any;
}

export const MapStatusBar: React.FC<MapStatusBarProps> = ({
  statusMessage,
}) => {
  if (!statusMessage) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text} numberOfLines={1}>
        {statusMessage}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    zIndex: 10,
  },
  text: {
    color: '#fff',
    fontSize: 12,
  },
});
