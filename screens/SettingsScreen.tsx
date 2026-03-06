import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSettings } from '../contexts/SettingsContext';

export default function SettingsScreen() {
  const {
    hapticFeedback,
    scanSound,
    duplicateWarning,
    setHapticFeedback,
    setScanSound,
    setDuplicateWarning,
  } = useSettings();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Scan Preferences</Text>

        <View style={styles.row}>
          <View style={styles.rowTextContainer}>
            <Text style={styles.rowLabel}>Haptic Feedback</Text>
            <Text style={styles.rowSubtitle}>Vibrate on successful scan</Text>
          </View>
          <Switch value={hapticFeedback} onValueChange={setHapticFeedback} />
        </View>

        <View style={styles.row}>
          <View style={styles.rowTextContainer}>
            <Text style={styles.rowLabel}>Scan Sound</Text>
            <Text style={styles.rowSubtitle}>Play sound on successful scan</Text>
          </View>
          <Switch value={scanSound} onValueChange={setScanSound} />
        </View>

        <View style={styles.row}>
          <View style={styles.rowTextContainer}>
            <Text style={styles.rowLabel}>Duplicate ISBN Warning</Text>
            <Text style={styles.rowSubtitle}>Warn when scanning a previously scanned ISBN</Text>
          </View>
          <Switch value={duplicateWarning} onValueChange={setDuplicateWarning} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  rowTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  rowSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
});
