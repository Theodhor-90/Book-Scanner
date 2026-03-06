import { useCallback } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();

  const handleBarcodeDetected = useCallback((barcodeValue: string) => {
    console.log('Barcode detected:', barcodeValue);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && (
        <CameraViewfinder isActive={isFocused} onBarcodeDetected={handleBarcodeDetected} />
      )}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
    </View>
  );
}
