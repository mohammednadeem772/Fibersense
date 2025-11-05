import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { Camera } from 'react-native-vision-camera';

export const useCameraPermission = () => {
  const [hasCameraPermission, setHasCameraPermission] =
    useState<boolean>(false);
  const [isPermissionChecking, setIsPermissionChecking] =
    useState<boolean>(false);

  const checkCameraPermission = useCallback(async (): Promise<boolean> => {
    try {
      setIsPermissionChecking(true);

      const cameraPermission = await Camera.requestCameraPermission();
      const microphonePermission = await Camera.requestMicrophonePermission();

      const hasPermission =
        cameraPermission === 'granted' && microphonePermission === 'granted';

        
        if (!hasPermission) {
          Alert.alert(
            'Camera Permission Required',
            'This app needs camera and microphone permissions to capture photos and videos.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Grant Permission', onPress: checkCameraPermission },
            ],
          );
        }
        
      setHasCameraPermission(hasPermission);
      return hasPermission;
    } catch (error) {
      console.error('Error checking camera permission:', error);
      setHasCameraPermission(false);
      return false;
    } finally {
      setIsPermissionChecking(false);
    }
  }, []);

  return {
    hasCameraPermission,
    isPermissionChecking,
    checkCameraPermission,
  };
};
