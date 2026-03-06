import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import type { CameraPermissionStatus } from 'react-native-vision-camera';

export function useCameraPermissionFlow(): {
  permissionStatus: CameraPermissionStatus;
} {
  const [permissionStatus, setPermissionStatus] =
    useState<CameraPermissionStatus>('not-determined');

  useEffect(() => {
    const status = Camera.getCameraPermissionStatus();

    if (status !== 'not-determined') {
      setPermissionStatus(status);
      return;
    }

    Alert.alert(
      'Camera Access',
      'Book Scanner needs camera access to scan ISBN barcodes from your books.',
      [
        {
          text: 'Continue',
          onPress: async () => {
            const result = await Camera.requestCameraPermission();
            setPermissionStatus(result);
          },
        },
      ],
    );
  }, []);

  return { permissionStatus };
}
