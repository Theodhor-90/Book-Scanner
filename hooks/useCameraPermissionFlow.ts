import { useState, useEffect, useRef } from 'react';
import { Alert, AppState } from 'react-native';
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

  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active' && appStateRef.current !== 'active') {
        const newStatus = Camera.getCameraPermissionStatus();
        setPermissionStatus(newStatus);
      }
      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return { permissionStatus };
}
