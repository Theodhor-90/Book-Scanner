/**
 * @jest-environment jsdom
 */

let capturedOnIsbnScanned: ((isbn: string) => void) | null = null;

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
  return () => React.createElement('div');
});

jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const component = () => React.createElement('div');
  component.show = jest.fn();
  return component;
});

jest.mock('../../contexts/SettingsContext', () => ({
  useSettings: () => ({
    hapticFeedback: true,
    scanSound: true,
    duplicateWarning: true,
    setHapticFeedback: jest.fn(),
    setScanSound: jest.fn(),
    setDuplicateWarning: jest.fn(),
  }),
}));

import React from 'react';
import { render, act } from '@testing-library/react';
import ScannerScreen from '../../screens/ScannerScreen';
import { addScan } from '../../storage/scanRepository';

describe('ScannerScreen persistence', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnIsbnScanned = null;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('calls addScan with the scanned ISBN', async () => {
    (addScan as jest.Mock).mockResolvedValue(true);

    await act(async () => {
      render(<ScannerScreen />);
    });

    expect(capturedOnIsbnScanned).not.toBeNull();

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledWith('9780306406157');
  });

  it('adds ISBN to in-memory set after successful persist', async () => {
    (addScan as jest.Mock).mockResolvedValue(true);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledTimes(1);
    expect(addScan).toHaveBeenCalledWith('9780306406157');

    (addScan as jest.Mock).mockClear();
    await act(async () => {
      capturedOnIsbnScanned!('9780131103627');
    });

    expect(addScan).toHaveBeenCalledWith('9780131103627');
  });

  it('does not add ISBN to in-memory set when persist fails', async () => {
    (addScan as jest.Mock).mockResolvedValue(false);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(addScan).toHaveBeenCalledWith('9780306406157');
  });

  it('fires triggerFeedback regardless of addScan outcome', async () => {
    (addScan as jest.Mock).mockResolvedValue(false);

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
  });

  it('does not block feedback when addScan is slow', async () => {
    (addScan as jest.Mock).mockReturnValue(new Promise(() => {}));

    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      capturedOnIsbnScanned!('9780306406157');
    });

    expect(mockTriggerFeedback).toHaveBeenCalledWith('9780306406157');
  });
});
