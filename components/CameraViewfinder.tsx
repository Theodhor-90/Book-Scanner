import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { StyleSheet, View, Text } from 'react-native';

export default function CameraViewfinder() {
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
      <Camera device={device} isActive={true} style={StyleSheet.absoluteFill} />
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
