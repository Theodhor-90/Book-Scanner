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

const mockToastShow = jest.fn();
jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const component = () => React.createElement('div');
  component.show = mockToastShow;
  return component;
});

import React from 'react';
import { render, cleanup, act } from '@testing-library/react';
import ScannerScreen from '../../screens/ScannerScreen';
import { getAllScans, addScan } from '../../storage/scanRepository';

describe('ScannerScreen integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnIsbnScanned = null;
    capturedBadgeCount = undefined;
    mockSettings.duplicateWarning = true;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('persists scanned ISBN via addScan and increments scan count', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);
    (addScan as jest.Mock).mockResolvedValue(true);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledWith('9780306406157');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
    expect(capturedBadgeCount).toBe(1);
  });

  it('hydrates in-memory set and detects duplicate on re-hydration', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).not.toHaveBeenCalled();
    expect(mockTriggerFeedback).not.toHaveBeenCalled();
    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'error' })
    );
  });

  it('treats ISBN as new after re-hydration with empty storage', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' },
    ]);

    await act(async () => {
      render(<ScannerScreen />);
    });

    cleanup();

    (getAllScans as jest.Mock).mockResolvedValue([]);
    (addScan as jest.Mock).mockResolvedValue(true);
    capturedOnIsbnScanned = null;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledWith('9780306406157');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
  });

  it('shows duplicate indicator when duplicate warning ON and ISBN in history', async () => {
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

    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        text1: 'Already Scanned',
        text2: '9780306406157',
      })
    );
    expect(addScan).not.toHaveBeenCalled();
  });

  it('allows re-scan when duplicate warning OFF even if ISBN in history', async () => {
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
    const duplicateCalls = mockToastShow.mock.calls.filter(
      (call: any[]) => call[0]?.text1 === 'Already Scanned'
    );
    expect(duplicateCalls).toHaveLength(0);
  });

  it('fires triggerFeedback and persists for new ISBN (feedback pipeline intact)', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);
    (addScan as jest.Mock).mockResolvedValue(true);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780131103627');
    expect(addScan).toHaveBeenCalledWith('9780131103627');
    expect(capturedBadgeCount).toBe(1);
    const duplicateCalls = mockToastShow.mock.calls.filter(
      (call: any[]) => call[0]?.text1 === 'Already Scanned'
    );
    expect(duplicateCalls).toHaveLength(0);
  });

  it('does not crash and still fires feedback when addScan fails', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);
    (addScan as jest.Mock).mockResolvedValue(false);

    let container: HTMLElement;
    await act(async () => {
      const result = render(<ScannerScreen />);
      container = result.container;
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(container!).toBeTruthy();
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
    expect(addScan).toHaveBeenCalledWith('9780306406157');
  });

  it('does not add ISBN to in-memory set when addScan fails', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);
    (addScan as jest.Mock).mockResolvedValueOnce(false).mockResolvedValue(true);
    mockSettings.duplicateWarning = true;

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledWith('9780306406157');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');

    (addScan as jest.Mock).mockClear();
    mockTriggerFeedback.mockClear();

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledWith('9780306406157');
    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
  });
});
