import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { ScanRecord } from '../types/scan';

const STORAGE_KEY = '@book-scanner/scans';

export async function getAllScans(): Promise<ScanRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read scans from AsyncStorage', error);
    return [];
  }
}

export async function addScan(isbn: string): Promise<boolean> {
  try {
    const newRecord: ScanRecord = {
      id: randomUUID(),
      isbn,
      timestamp: new Date().toISOString(),
    };
    const existing = await getAllScans();
    const updated = [newRecord, ...existing];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to write scan to AsyncStorage', error);
    return false;
  }
}

export async function deleteScan(id: string): Promise<boolean> {
  try {
    const existing = await getAllScans();
    const filtered = existing.filter(record => record.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Failed to delete scan from AsyncStorage', error);
    return false;
  }
}

export async function clearAllScans(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Failed to clear scans from AsyncStorage', error);
    return false;
  }
}

export async function hasIsbn(isbn: string): Promise<boolean> {
  try {
    const scans = await getAllScans();
    return scans.some(record => record.isbn === isbn);
  } catch (error) {
    console.error('Failed to check ISBN in AsyncStorage', error);
    return false;
  }
}
