import { useCallback } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import { useScanFeedback } from '../hooks/useScanFeedback';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();
  const { triggerFeedback } = useScanFeedback();

  const handleIsbnScanned = useCallback((isbn: string) => {
    triggerFeedback(isbn);
  }, [triggerFeedback]);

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
      <Toast />
    </View>
  );
}
