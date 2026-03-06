/**
 * @jest-environment jsdom
 */

const mockAlert = { alert: jest.fn() };
const mockSetOptions = jest.fn();

jest.mock('react-native', () => ({
  View: 'div',
  Text: 'span',
  Pressable: ({ onPress, children, ...rest }: any) => {
    const React = require('react');
    return React.createElement('button', { onClick: onPress, ...rest }, children);
  },
  FlatList: ({ data, renderItem, keyExtractor, ListEmptyComponent, contentContainerStyle }: any) => {
    const React = require('react');
    if (!data || data.length === 0) {
      return React.createElement('div', { style: contentContainerStyle },
        typeof ListEmptyComponent === 'function' ? React.createElement(ListEmptyComponent) : ListEmptyComponent
      );
    }
    return React.createElement('div', { style: contentContainerStyle },
      data.map((item: any, index: number) => {
        const key = keyExtractor ? keyExtractor(item, index) : index;
        return React.createElement('div', { key }, renderItem({ item }));
      })
    );
  },
  Alert: mockAlert,
  StyleSheet: { create: (s: any) => s },
  Animated: {
    Value: class {
      _value: number;
      constructor(v: number) { this._value = v; }
      setValue() {}
    },
    View: 'div',
    spring: () => ({ start: jest.fn() }),
  },
  PanResponder: { create: () => ({ panHandlers: {} }) },
}));

jest.mock('../../storage/scanRepository', () => ({
  getAllScans: jest.fn(),
  deleteScan: jest.fn(),
  clearAllScans: jest.fn(),
  hasIsbn: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useNavigation: () => ({ setOptions: mockSetOptions }),
}));

import React from 'react';
import { render, screen, act, waitFor, fireEvent } from '@testing-library/react';
import HistoryScreen from '../../screens/HistoryScreen';
import { getAllScans, deleteScan, clearAllScans } from '../../storage/scanRepository';
import { ScanRecord } from '../../types/scan';

const MOCK_SCANS: ScanRecord[] = [
  { id: 'id-1', isbn: '9780306406157', timestamp: '2026-03-06T14:30:00.000Z' },
  { id: 'id-2', isbn: '9780131103627', timestamp: '2026-03-06T10:15:00.000Z' },
];

describe('HistoryScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getAllScans as jest.Mock).mockResolvedValue(MOCK_SCANS);
    (deleteScan as jest.Mock).mockResolvedValue(true);
    (clearAllScans as jest.Mock).mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders scan records with ISBN and formatted timestamp', async () => {
    await act(async () => {
      render(<HistoryScreen />);
    });

    expect(screen.getByText('9780306406157')).toBeTruthy();
    expect(screen.getByText('9780131103627')).toBeTruthy();

    const date1 = new Date('2026-03-06T14:30:00.000Z');
    const formatted1 = `${date1.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${date1.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    expect(screen.getByText(formatted1)).toBeTruthy();

    const date2 = new Date('2026-03-06T10:15:00.000Z');
    const formatted2 = `${date2.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${date2.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    expect(screen.getByText(formatted2)).toBeTruthy();
  });

  it('swipe-to-delete removes the entry', async () => {
    await act(async () => {
      render(<HistoryScreen />);
    });

    expect(screen.getByText('9780306406157')).toBeTruthy();

    const deleteButtons = screen.getAllByText('Delete');

    // After initial render, update getAllScans to return only the second record
    // so when we trigger a re-load after delete, the list updates correctly
    (deleteScan as jest.Mock).mockResolvedValue(true);
    (getAllScans as jest.Mock).mockResolvedValue([MOCK_SCANS[1]]);

    const deleteButton = deleteButtons[0].closest('button')!;

    await act(async () => {
      fireEvent.click(deleteButton);
      // Flush the async chain: onClick → handleDelete → await deleteScan → setScans
      await new Promise((r) => setTimeout(r, 0));
    });

    expect(deleteScan).toHaveBeenCalledWith('id-1');
    expect(screen.queryByText('9780306406157')).toBeNull();
  });

  it('Clear All with confirmation clears all entries', async () => {
    await act(async () => {
      render(<HistoryScreen />);
    });

    expect(screen.getByText('9780306406157')).toBeTruthy();

    const setOptionsCall = mockSetOptions.mock.calls.find(
      (call: any[]) => call[0].headerRight !== undefined
    );
    expect(setOptionsCall).toBeTruthy();

    const headerRightFn = setOptionsCall[0].headerRight;
    const { container } = render(headerRightFn());
    const clearAllButton = container.querySelector('button');
    expect(clearAllButton).toBeTruthy();

    await act(async () => {
      clearAllButton!.click();
    });

    expect(mockAlert.alert).toHaveBeenCalledWith(
      'Clear All Scans?',
      'This will permanently delete all scan records.',
      expect.arrayContaining([
        expect.objectContaining({ text: 'Cancel' }),
        expect.objectContaining({ text: 'Clear All', style: 'destructive' }),
      ])
    );

    const alertButtons = mockAlert.alert.mock.calls[0][2];
    const destructiveButton = alertButtons.find((b: any) => b.style === 'destructive');

    await act(async () => {
      await destructiveButton.onPress();
    });

    expect(clearAllScans).toHaveBeenCalled();
  });

  it('shows empty state when no records exist', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);

    await act(async () => {
      render(<HistoryScreen />);
    });

    expect(screen.getByText('No scans yet')).toBeTruthy();
  });
});
