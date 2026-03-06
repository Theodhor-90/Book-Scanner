import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { ScanRecord } from '../types/scan';

const STORAGE_KEY = '@book-scanner/scans';

export async function getAllScans(): Promise<ScanRecord[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  return JSON.parse(raw);
}

export async function addScan(isbn: string): Promise<boolean> {
  const newRecord: ScanRecord = {
    id: randomUUID(),
    isbn,
    timestamp: new Date().toISOString(),
  };
  const existing = await getAllScans();
  const updated = [newRecord, ...existing];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return true;
}

export async function deleteScan(id: string): Promise<boolean> {
  const existing = await getAllScans();
  const filtered = existing.filter(record => record.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

export async function clearAllScans(): Promise<boolean> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  return true;
}

export async function hasIsbn(isbn: string): Promise<boolean> {
  const scans = await getAllScans();
  return scans.some(record => record.isbn === isbn);
}
