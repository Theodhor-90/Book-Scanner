import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && <CameraViewfinder isActive={isFocused} />}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
    </View>
  );
}
