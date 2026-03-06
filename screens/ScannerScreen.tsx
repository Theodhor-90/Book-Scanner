import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import { useScanFeedback } from '../hooks/useScanFeedback';
import { getAllScans, addScan } from '../storage/scanRepository';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';
import ScanCounterBadge from '../components/ScanCounterBadge';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();
  const { triggerFeedback } = useScanFeedback();
  const { duplicateWarning } = useSettings();
  const theme = useTheme();
  const [scanCount, setScanCount] = useState(0);
  const duplicateScanIdRef = useRef(0);
  const appStateRef = useRef(AppState.currentState);
  const [isAppInForeground, setIsAppInForeground] = useState(true);
  const [lastDuplicate, setLastDuplicate] = useState<{ isbn: string; scanId: number } | null>(null);
  const historyIsbnSetRef = useRef<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        try {
          const records = await getAllScans();
          if (!cancelled) {
            historyIsbnSetRef.current = new Set(records.map(r => r.isbn));
          }
        } catch {
          if (!cancelled) {
            historyIsbnSetRef.current = new Set();
          }
        }
      })();
      return () => { cancelled = true; };
    }, [])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        setIsAppInForeground(true);
      } else if (nextAppState.match(/inactive|background/)) {
        setIsAppInForeground(false);
      }
      appStateRef.current = nextAppState;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (lastDuplicate) {
      Toast.show({
        type: 'error',
        text1: 'Already Scanned',
        text2: lastDuplicate.isbn,
        position: 'bottom',
        visibilityTime: 2000,
      });
    }
  }, [lastDuplicate]);

  const handleIsbnScanned = useCallback((isbn: string) => {
    if (duplicateWarning && historyIsbnSetRef.current.has(isbn)) {
      duplicateScanIdRef.current += 1;
      setLastDuplicate({ isbn, scanId: duplicateScanIdRef.current });
      return;
    }
    setLastDuplicate(null);
    triggerFeedback(isbn);
    setScanCount(prev => prev + 1);
    addScan(isbn).then((success) => {
      if (success) {
        historyIsbnSetRef.current.add(isbn);
      }
    });
  }, [triggerFeedback, duplicateWarning]);

  const { processBarcode } = useIsbnScanner(handleIsbnScanned);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {permissionStatus === 'granted' && (
        <>
          <CameraViewfinder isActive={isFocused && isAppInForeground} onBarcodeDetected={processBarcode} />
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
