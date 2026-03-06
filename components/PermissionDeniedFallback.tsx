import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

export default function PermissionDeniedFallback() {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        Camera access is required to scan ISBN barcodes. Please enable it in
        your device settings.
      </Text>
      <Pressable style={styles.button} onPress={() => Linking.openSettings()}>
        <Text style={styles.buttonText}>Open Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  message: {
    textAlign: 'center',
    fontSize: 16,
    color: '#555',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});
