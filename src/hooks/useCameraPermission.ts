import { useState, useCallback } from 'react';
import { Camera } from 'react-native-vision-camera';
import { useAlert } from '../components/AlertProvider';

export const useCameraPermission = () => {
  const { showAlert } = useAlert();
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

      setHasCameraPermission(hasPermission);

      if (!hasPermission) {
        showAlert(
          'Camera Permission Required',
          'This app needs camera and microphone permissions to capture photos and videos.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Grant Permission', onPress: checkCameraPermission },
          ],
        );
      }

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
