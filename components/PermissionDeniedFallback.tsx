import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function PermissionDeniedFallback() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.message, { color: theme.textSecondary }]}>
        Camera access is required to scan ISBN barcodes. Please enable it in
        your device settings.
      </Text>
      <Pressable style={[styles.button, { backgroundColor: theme.accent }]} onPress={() => Linking.openSettings()}>
        <Text style={[styles.buttonText, { color: theme.text }]}>Open Settings</Text>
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
  },
  button: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
  },
});
