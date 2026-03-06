import React, { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getAllScans, deleteScan, clearAllScans } from '../storage/scanRepository';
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
  const navigation = useNavigation();

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Scans?',
      'This will permanently delete all scan records.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearAllScans();
            setScans([]);
          },
        },
      ]
    );
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: scans.length > 0
        ? () => (
            <Pressable onPress={handleClearAll}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, scans.length]);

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
        contentContainerStyle={{ flexGrow: 1 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No scans yet</Text>
          </View>
        }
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
  clearAllText: {
    color: '#ff3b30',
    fontSize: 16,
    marginRight: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
