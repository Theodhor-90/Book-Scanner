/**
 * @jest-environment jsdom
 */

let appStateChangeListener: ((state: string) => void) | null = null;

jest.mock('react-native', () => ({
  View: 'div',
  StyleSheet: { create: (s: any) => s },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn((event: string, callback: (state: string) => void) => {
      appStateChangeListener = callback;
      return { remove: jest.fn() };
    }),
  },
}));

jest.mock('../../contexts/ThemeContext', () => ({
  useTheme: () => ({
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#000000',
    textSecondary: '#666666',
    accent: '#007AFF',
    destructive: '#FF3B30',
    border: '#EEEEEE',
    badgeBackground: 'rgba(0, 0, 0, 0.6)',
  }),
}));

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

jest.mock('../../storage/scanRepository', () => ({
  getAllScans: jest.fn().mockResolvedValue([]),
  addScan: jest.fn().mockResolvedValue(true),
}));

let mockIsFocused = true;
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useIsFocused: () => mockIsFocused,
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

let capturedIsActive: boolean | undefined;
jest.mock('../../components/CameraViewfinder', () => {
  const React = require('react');
  return (props: { isActive: boolean }) => {
    capturedIsActive = props.isActive;
    return React.createElement('div');
  };
});

jest.mock('../../components/PermissionDeniedFallback', () => {
  const React = require('react');
  return () => React.createElement('div');
});

jest.mock('../../components/ScanCounterBadge', () => {
  const React = require('react');
  return (props: { count: number }) => React.createElement('div');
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

describe('Camera backgrounding – ScannerScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedIsActive = undefined;
    appStateChangeListener = null;
    mockIsFocused = true;
  });

  it('camera isActive is true when focused and in foreground', async () => {
    await act(async () => {
      render(<ScannerScreen />);
    });

    expect(capturedIsActive).toBe(true);
  });

  it('camera isActive becomes false when app goes to background', async () => {
    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      appStateChangeListener!('background');
    });

    expect(capturedIsActive).toBe(false);
  });

  it('camera isActive becomes true when app returns to foreground', async () => {
    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      appStateChangeListener!('background');
    });

    await act(async () => {
      appStateChangeListener!('active');
    });

    expect(capturedIsActive).toBe(true);
  });

  it('camera isActive becomes false when app goes to inactive', async () => {
    await act(async () => {
      render(<ScannerScreen />);
    });

    await act(async () => {
      appStateChangeListener!('inactive');
    });

    expect(capturedIsActive).toBe(false);
  });

  it('camera isActive combines isFocused and foreground state', async () => {
    mockIsFocused = false;

    await act(async () => {
      render(<ScannerScreen />);
    });

    expect(capturedIsActive).toBe(false);
  });
});
