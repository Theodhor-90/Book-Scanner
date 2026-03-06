import { View } from 'react-native';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && <CameraViewfinder />}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
    </View>
  );
}
