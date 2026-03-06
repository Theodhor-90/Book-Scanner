/**
 * @jest-environment jsdom
 */

jest.mock('react-native', () => ({
  View: 'div',
  StyleSheet: { create: (s: any) => s },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.mock('../../storage/scanRepository', () => ({
  getAllScans: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useIsFocused: () => true,
}));

jest.mock('../../hooks/useCameraPermissionFlow', () => ({
  useCameraPermissionFlow: () => ({ permissionStatus: 'granted' }),
}));

jest.mock('../../hooks/useScanFeedback', () => ({
  useScanFeedback: () => ({ triggerFeedback: jest.fn() }),
}));

jest.mock('../../hooks/useIsbnScanner', () => ({
  useIsbnScanner: () => ({ processBarcode: jest.fn() }),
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
import { getAllScans } from '../../storage/scanRepository';
import { ScanRecord } from '../../types/scan';

const MOCK_SCANS: ScanRecord[] = [
  { id: 'id-1', isbn: '9780306406157', timestamp: '2026-03-06T14:30:00.000Z' },
  { id: 'id-2', isbn: '9780131103627', timestamp: '2026-03-06T10:15:00.000Z' },
];

describe('ScannerScreen hydration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('calls getAllScans on mount', async () => {
    (getAllScans as jest.Mock).mockResolvedValue(MOCK_SCANS);

    await act(async () => {
      render(<ScannerScreen />);
    });

    expect(getAllScans).toHaveBeenCalled();
  });

  it('renders after hydration with populated storage', async () => {
    (getAllScans as jest.Mock).mockResolvedValue(MOCK_SCANS);

    let container: HTMLElement;
    await act(async () => {
      const result = render(<ScannerScreen />);
      container = result.container;
    });

    expect(container!).toBeTruthy();
  });

  it('renders after hydration with empty storage', async () => {
    (getAllScans as jest.Mock).mockResolvedValue([]);

    let container: HTMLElement;
    await act(async () => {
      const result = render(<ScannerScreen />);
      container = result.container;
    });

    expect(container!).toBeTruthy();
    expect(getAllScans).toHaveBeenCalled();
  });

  it('does not crash when getAllScans rejects', async () => {
    (getAllScans as jest.Mock).mockRejectedValue(new Error('Storage error'));

    let container: HTMLElement;
    await act(async () => {
      const result = render(<ScannerScreen />);
      container = result.container;
    });

    expect(container!).toBeTruthy();
    expect(getAllScans).toHaveBeenCalled();
  });
});
