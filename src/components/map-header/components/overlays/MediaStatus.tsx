import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CapturedMedia } from '../../types/map.types';

interface MediaStatusProps {
  capturedMedia: CapturedMedia[];
}

export const MediaStatus: React.FC<MediaStatusProps> = ({
  capturedMedia,
}) => {
  if (!capturedMedia || capturedMedia.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.label}>📷 Media</Text>
        <Text style={styles.count}>{capturedMedia.length} items</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 80,
    right: 16,
    zIndex: 10,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  count: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
});
