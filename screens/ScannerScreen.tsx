import { useCallback } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();

  const handleIsbnScanned = useCallback((isbn: string) => {
    console.log('Scanned ISBN:', isbn);
  }, []);

  const { processBarcode } = useIsbnScanner(handleIsbnScanned);

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && (
        <CameraViewfinder isActive={isFocused} onBarcodeDetected={processBarcode} />
      )}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
    </View>
  );
}
