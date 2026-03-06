/**
 * @jest-environment jsdom
 */

let capturedOnIsbnScanned: ((isbn: string) => void) | null = null;

const mockSettings = {
  hapticFeedback: true,
  scanSound: true,
  duplicateWarning: true,
  setHapticFeedback: jest.fn(),
  setScanSound: jest.fn(),
  setDuplicateWarning: jest.fn(),
};

jest.mock('../../contexts/SettingsContext', () => ({
  useSettings: () => mockSettings,
}));

jest.mock('react-native', () => ({
  View: 'div',
  StyleSheet: { create: (s: any) => s },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.mock('../../storage/scanRepository', () => ({
  getAllScans: jest.fn().mockResolvedValue([]),
  addScan: jest.fn().mockResolvedValue(true),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useIsFocused: () => true,
}));

jest.mock('../../hooks/useCameraPermissionFlow', () => ({
  useCameraPermissionFlow: () => ({ permissionStatus: 'granted' }),
}));

const mockTriggerFeedback = jest.fn();
jest.mock('../../hooks/useScanFeedback', () => ({
  useScanFeedback: () => ({ triggerFeedback: mockTriggerFeedback }),
}));

jest.mock('../../hooks/useIsbnScanner', () => ({
  useIsbnScanner: (onIsbnScanned: (isbn: string) => void) => {
    capturedOnIsbnScanned = onIsbnScanned;
    return { processBarcode: jest.fn() };
  },
}));

jest.mock('../../components/CameraViewfinder', () => {
  const React = require('react');
  return () => React.createElement('div');
});

jest.mock('../../components/PermissionDeniedFallback', () => {
  const React = require('react');
  return () => React.createElement('div');
});

jest.mock('../../components/ScanCounterBadge', () => {
  const React = require('react');
  return (props: { count: number }) => React.createElement('div');
});

const mockToastShow = jest.fn();
jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const component = () => React.createElement('div');
  component.show = mockToastShow;
  return component;
});

import React from 'react';
import { render, act } from '@testing-library/react';
import ScannerScreen from '../../screens/ScannerScreen';
import { getAllScans } from '../../storage/scanRepository';

describe('ScannerScreen duplicate indicator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnIsbnScanned = null;
    mockSettings.duplicateWarning = true;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows duplicate toast when a full-history duplicate is detected', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        text1: 'Already Scanned',
        text2: '9780306406157',
      })
    );
  });

  it('does not show duplicate toast for non-duplicate scans', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    const duplicateCalls = mockToastShow.mock.calls.filter(
      (call: any[]) => call[0]?.text1 === 'Already Scanned'
    );
    expect(duplicateCalls).toHaveLength(0);
  });

  it('does not show duplicate toast when duplicate warning is disabled', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);
    mockSettings.duplicateWarning = false;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    const duplicateCalls = mockToastShow.mock.calls.filter(
      (call: any[]) => call[0]?.text1 === 'Already Scanned'
    );
    expect(duplicateCalls).toHaveLength(0);
  });

  it('shows duplicate toast on consecutive scans of the same duplicate ISBN', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        text1: 'Already Scanned',
        text2: '9780306406157',
      })
    );

    mockToastShow.mockClear();

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        text1: 'Already Scanned',
        text2: '9780306406157',
      })
    );
  });

  it('duplicate toast auto-dismisses and does not block continued scanning', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({
        visibilityTime: 2000,
      })
    );

    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780131103627');
  });
});
