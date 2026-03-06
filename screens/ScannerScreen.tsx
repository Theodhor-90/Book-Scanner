import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import { useScanFeedback } from '../hooks/useScanFeedback';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';
import ScanCounterBadge from '../components/ScanCounterBadge';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();
  const { triggerFeedback } = useScanFeedback();
  const [scanCount, setScanCount] = useState(0);

  const handleIsbnScanned = useCallback((isbn: string) => {
    triggerFeedback(isbn);
    setScanCount(prev => prev + 1);
  }, [triggerFeedback]);

  const { processBarcode } = useIsbnScanner(handleIsbnScanned);

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && (
        <>
          <CameraViewfinder isActive={isFocused} onBarcodeDetected={processBarcode} />
          <ScanCounterBadge count={scanCount} />
        </>
      )}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
      <Toast />
    </View>
  );
}
