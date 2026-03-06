import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { StyleSheet, View, Text } from 'react-native';

interface CameraViewfinderProps {
  isActive: boolean;
}

export default function CameraViewfinder({ isActive }: CameraViewfinderProps) {
  const device = useCameraDevice('back');

  if (!device) {
    return (
      <View style={styles.container}>
        <Text>No camera device available.</Text>
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camera device={device} isActive={isActive} style={StyleSheet.absoluteFill} />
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
