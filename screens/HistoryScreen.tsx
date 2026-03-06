import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAllScans, deleteScan } from '../storage/scanRepository';
import { ScanRecord } from '../types/scan';
import SwipeableRow from '../components/SwipeableRow';

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  const datePart = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${datePart} at ${timePart}`;
}

export default function HistoryScreen() {
  const [scans, setScans] = useState<ScanRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const records = await getAllScans();
        setScans(records);
      })();
    }, [])
  );

  const handleDelete = async (id: string) => {
    const success = await deleteScan(id);
    if (success) {
      setScans((prev) => prev.filter((scan) => scan.id !== id));
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={scans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SwipeableRow onDelete={() => handleDelete(item.id)}>
            <View style={styles.item}>
              <Text style={styles.isbn}>{item.isbn}</Text>
              <Text style={styles.timestamp}>{formatTimestamp(item.timestamp)}</Text>
            </View>
          </SwipeableRow>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  item: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  isbn: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});
