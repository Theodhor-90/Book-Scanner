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

let capturedBadgeCount: number | undefined;
jest.mock('../../components/ScanCounterBadge', () => {
  const React = require('react');
  return (props: { count: number }) => {
    capturedBadgeCount = props.count;
    return React.createElement('div');
  };
});

jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const component = () => React.createElement('div');
  component.show = jest.fn();
  return component;
});

import React from 'react';
import { render, act } from '@testing-library/react';
import ScannerScreen from '../../screens/ScannerScreen';
import { getAllScans, addScan } from '../../storage/scanRepository';

describe('ScannerScreen duplicate detection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnIsbnScanned = null;
    capturedBadgeCount = undefined;
    mockSettings.duplicateWarning = true;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('skips addScan and feedback when duplicate warning enabled and ISBN in history', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);
    mockSettings.duplicateWarning = true;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).not.toHaveBeenCalled();
    expect(mockTriggerFeedback).not.toHaveBeenCalled();
  });

  it('calls addScan and feedback when duplicate warning enabled and ISBN NOT in history', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);
    mockSettings.duplicateWarning = true;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    expect(addScan).toHaveBeenCalledWith('9780131103627');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780131103627');
  });

  it('calls addScan and feedback when duplicate warning disabled even if ISBN in history', async () => {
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

    expect(addScan).toHaveBeenCalledWith('9780306406157');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
  });

  it('clears lastDuplicateIsbn when scanning a new ISBN after a duplicate', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);
    mockSettings.duplicateWarning = true;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).not.toHaveBeenCalled();
    expect(mockTriggerFeedback).not.toHaveBeenCalled();

    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    expect(addScan).toHaveBeenCalledWith('9780131103627');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780131103627');
  });

  it('does not increment scanCount when duplicate is detected', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);
    mockSettings.duplicateWarning = true;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    expect(capturedBadgeCount).toBe(1);
  });
});
