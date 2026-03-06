import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { StyleSheet, View, Text } from 'react-native';

interface CameraViewfinderProps {
  isActive: boolean;
  onBarcodeDetected?: (barcodeValue: string) => void;
}

export default function CameraViewfinder({ isActive, onBarcodeDetected }: CameraViewfinderProps) {
  const device = useCameraDevice('back');

  const codeScanner = useCodeScanner({
    codeTypes: ['ean-13', 'upc-a'],
    onCodeScanned: (codes) => {
      if (codes.length > 0 && codes[0].value) {
        onBarcodeDetected?.(codes[0].value);
      }
    },
  });

  if (!device) {
    return (
      <View style={styles.container}>
        <Text>No camera device available.</Text>
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camera device={device} isActive={isActive} codeScanner={codeScanner} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
