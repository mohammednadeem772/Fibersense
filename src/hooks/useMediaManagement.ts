import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CAPTURED_MEDIA_KEY,
  DEVIATION_KEY,
  DEVIATION_MEDIA_KEY,
} from '../storage/storageKeys';

export interface MediaItem {
  uri: string;
  type: 'photo' | 'video';
  timestamp: number;
  location: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  title?: string;
  videoLocations?: Array<{
    latitude: number;
    longitude: number;
    timestamp: number;
  }>;
}

export const useMediaManagement = (ringId?: string) => {
  const [capturedMedia, setCapturedMedia] = useState<MediaItem[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const loadCapturedMedia = useCallback(async () => {
    try {
      if (!ringId) return;

      const storedMedia = await AsyncStorage.getItem(
        `${DEVIATION_MEDIA_KEY}${ringId}`,
      );
      if (storedMedia) {
        const media = JSON.parse(storedMedia);
        setCapturedMedia(media);
        console.log(`📸 Loaded ${media.length} media items for deviation`);
      }
    } catch (error) {
      console.error('Error loading captured media:', error);
    }
  }, [ringId]);

  const saveMediaToStorage = useCallback(
    async (media: MediaItem[]) => {
      try {
        if (!ringId) return;
        await AsyncStorage.setItem(
          `${DEVIATION_MEDIA_KEY}${ringId}`,
          JSON.stringify(media),
        );
      } catch (error) {
        console.error('Error saving media:', error);
      }
    },
    [ringId],
  );

  const addMedia = useCallback(
    async (newMedia: MediaItem) => {
      const updatedMedia = [...capturedMedia, newMedia];
      setCapturedMedia(updatedMedia);
      await saveMediaToStorage(updatedMedia);
      return updatedMedia;
    },
    [capturedMedia, saveMediaToStorage],
  );

  const removeMedia = useCallback(
    async (mediaToDelete: MediaItem) => {
      const updatedMedia = capturedMedia.filter(
        media => media.timestamp !== mediaToDelete.timestamp,
      );
      setCapturedMedia(updatedMedia);
      await saveMediaToStorage(updatedMedia);
      return updatedMedia;
    },
    [capturedMedia, saveMediaToStorage],
  );

  const clearAllMedia = useCallback(async () => {
    setCapturedMedia([]);
    if (ringId) {
      await AsyncStorage.removeItem(`${DEVIATION_MEDIA_KEY}${ringId}`);
    }
  }, [ringId]);

  const saveDeviation = useCallback(
    async (description: string, location: any) => {
      if (!description.trim() || capturedMedia.length === 0 || !ringId) {
        throw new Error('Missing required data');
      }

      try {
        setIsSaving(true);

        const deviationData = {
          ringId,
          description: description.trim(),
          location,
          media: capturedMedia,
          timestamp: Date.now(),
          mediaCount: capturedMedia.length,
          photos: capturedMedia.filter(m => m.type === 'photo').length,
          videos: capturedMedia.filter(m => m.type === 'video').length,
        };

        const deviationKey = `${DEVIATION_KEY}${ringId}_${Date.now()}`;
        console.log("deviationData",JSON.stringify(deviationData));
        await AsyncStorage.setItem(deviationKey, JSON.stringify(deviationData));
        await AsyncStorage.setItem(
          `${CAPTURED_MEDIA_KEY}${ringId}`,
          JSON.stringify(capturedMedia),
        );

        return deviationData;
      } finally {
        setIsSaving(false);
      }
    },
    [ringId, capturedMedia],
  );

  return {
    capturedMedia,
    isSaving,
    loadCapturedMedia,
    addMedia,
    removeMedia,
    clearAllMedia,
    saveDeviation,
  };
};
