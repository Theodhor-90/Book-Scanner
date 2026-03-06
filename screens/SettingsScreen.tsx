import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';

export default function SettingsScreen() {
  const {
    hapticFeedback,
    scanSound,
    duplicateWarning,
    setHapticFeedback,
    setScanSound,
    setDuplicateWarning,
  } = useSettings();
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>Scan Preferences</Text>

        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowTextContainer}>
            <Text style={[styles.rowLabel, { color: theme.text }]}>Haptic Feedback</Text>
            <Text style={[styles.rowSubtitle, { color: theme.textSecondary }]}>Vibrate on successful scan</Text>
          </View>
          <Switch value={hapticFeedback} onValueChange={setHapticFeedback} trackColor={{ false: undefined, true: theme.accent }} />
        </View>

        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowTextContainer}>
            <Text style={[styles.rowLabel, { color: theme.text }]}>Scan Sound</Text>
            <Text style={[styles.rowSubtitle, { color: theme.textSecondary }]}>Play sound on successful scan</Text>
          </View>
          <Switch value={scanSound} onValueChange={setScanSound} trackColor={{ false: undefined, true: theme.accent }} />
        </View>

        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowTextContainer}>
            <Text style={[styles.rowLabel, { color: theme.text }]}>Duplicate ISBN Warning</Text>
            <Text style={[styles.rowSubtitle, { color: theme.textSecondary }]}>Warn when scanning a previously scanned ISBN</Text>
          </View>
          <Switch value={duplicateWarning} onValueChange={setDuplicateWarning} trackColor={{ false: undefined, true: theme.accent }} />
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
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  rowTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  rowSubtitle: {
    fontSize: 14,
    marginTop: 8,
  },
});
