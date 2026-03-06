jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => 'test-uuid-1'),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getAllScans,
  addScan,
  deleteScan,
  clearAllScans,
  hasIsbn,
} from '../../storage/scanRepository';

describe('scanRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2026-03-06T12:00:00.000Z');
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('addScan persists a record retrievable via getAllScans', async () => {
    const result = await addScan('9780306406157');

    expect(result).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@book-scanner/scans',
      JSON.stringify([
        { id: 'test-uuid-1', isbn: '9780306406157', timestamp: '2026-03-06T12:00:00.000Z' },
      ]),
    );

    const stored = (AsyncStorage.setItem as jest.Mock).mock.calls[0][1];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(stored);

    const scans = await getAllScans();
    expect(scans).toEqual([
      { id: 'test-uuid-1', isbn: '9780306406157', timestamp: '2026-03-06T12:00:00.000Z' },
    ]);
  });

  it('getAllScans returns [] when storage is empty', async () => {
    const scans = await getAllScans();
    expect(scans).toEqual([]);
  });

  it('deleteScan removes only the matching record', async () => {
    const records = [
      { id: 'id-a', isbn: '9780306406157', timestamp: '2026-03-06T12:00:00.000Z' },
      { id: 'id-b', isbn: '9780131103627', timestamp: '2026-03-06T12:01:00.000Z' },
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(records));

    const result = await deleteScan('id-a');

    expect(result).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@book-scanner/scans',
      JSON.stringify([records[1]]),
    );
  });

  it('clearAllScans removes all records', async () => {
    const result = await clearAllScans();

    expect(result).toBe(true);
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@book-scanner/scans');

    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    const scans = await getAllScans();
    expect(scans).toEqual([]);
  });

  it('hasIsbn returns true for existing ISBN', async () => {
    const records = [
      { id: 'id-a', isbn: '9780306406157', timestamp: '2026-03-06T12:00:00.000Z' },
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(records));

    const result = await hasIsbn('9780306406157');
    expect(result).toBe(true);
  });

  it('hasIsbn returns false for non-existent ISBN', async () => {
    const records = [
      { id: 'id-a', isbn: '9780306406157', timestamp: '2026-03-06T12:00:00.000Z' },
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(records));

    const result = await hasIsbn('9999999999999');
    expect(result).toBe(false);
  });

  it('all functions return defaults on AsyncStorage failure', async () => {
    (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('storage error'));
    (AsyncStorage.setItem as jest.Mock).mockRejectedValue(new Error('storage error'));
    (AsyncStorage.removeItem as jest.Mock).mockRejectedValue(new Error('storage error'));

    expect(await getAllScans()).toEqual([]);
    expect(await addScan('9780306406157')).toBe(false);
    expect(await deleteScan('some-id')).toBe(false);
    expect(await clearAllScans()).toBe(false);
    expect(await hasIsbn('9780306406157')).toBe(false);

    expect(console.error).toHaveBeenCalled();
  });

  it('getAllScans handles corrupted JSON gracefully', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('not valid json{');

    const scans = await getAllScans();
    expect(scans).toEqual([]);
    expect(console.error).toHaveBeenCalled();
  });
});
