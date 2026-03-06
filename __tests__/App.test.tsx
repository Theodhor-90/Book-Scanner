/**
 * @jest-environment jsdom
 */

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('react-native', () => ({
  View: 'div',
  StyleSheet: { create: (s: any) => s },
}));

jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }: { children: React.ReactNode }) => children,
}));

let renderedScreenName: string | null = null;
jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }: { children: React.ReactNode }) => children,
    Screen: ({ name, component: Component }: { name: string; component: React.FC }) => {
      renderedScreenName = name;
      return <Component />;
    },
  }),
}));

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

jest.mock('react-native-vision-camera', () => ({}));

jest.mock('../hooks/useCameraPermissionFlow', () => ({
  useCameraPermissionFlow: () => ({ permissionStatus: 'granted' }),
}));

jest.mock('../hooks/useScanFeedback', () => ({
  useScanFeedback: () => ({ triggerFeedback: jest.fn() }),
}));

jest.mock('../hooks/useIsbnScanner', () => ({
  useIsbnScanner: () => ({ processBarcode: jest.fn() }),
}));

jest.mock('../storage/scanRepository', () => ({
  getAllScans: jest.fn().mockResolvedValue([]),
  addScan: jest.fn().mockResolvedValue(true),
}));

jest.mock('../utils/duplicateWarning', () => ({
  isDuplicateWarningEnabled: () => true,
}));

jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const component = () => React.createElement('div');
  component.show = jest.fn();
  return component;
});

jest.mock('../components/CameraViewfinder', () => {
  const React = require('react');
  return () => React.createElement('div');
});

jest.mock('../components/PermissionDeniedFallback', () => {
  const React = require('react');
  return () => React.createElement('div');
});

jest.mock('../components/ScanCounterBadge', () => {
  const React = require('react');
  return () => React.createElement('div');
});

import React from 'react';
import { render, act } from '@testing-library/react';
import App from '../App';
import { useSettings } from '../contexts/SettingsContext';

let capturedSettings: ReturnType<typeof useSettings> | null = null;

jest.mock('../screens/ScannerScreen', () => {
  const React = require('react');
  return () => React.createElement('div', null, 'ScannerScreen');
});

jest.mock('../screens/HistoryScreen', () => {
  const React = require('react');
  return () => React.createElement('div', null, 'HistoryScreen');
});

jest.mock('../screens/SettingsScreen', () => {
  const { useSettings: useSettingsHook } = require('../contexts/SettingsContext');
  const React = require('react');
  return () => {
    const settings = useSettingsHook();
    capturedSettings = settings;
    return React.createElement(
      'div',
      { 'data-testid': 'settings-screen' },
      `hapticFeedback:${settings.hapticFeedback},scanSound:${settings.scanSound},duplicateWarning:${settings.duplicateWarning}`,
    );
  };
});

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedSettings = null;
    renderedScreenName = null;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders without crashing', async () => {
    await act(async () => {
      render(<App />);
    });
  });

  it('useSettings returns default values from within a screen', async () => {
    await act(async () => {
      render(<App />);
    });

    expect(capturedSettings).not.toBeNull();
    expect(capturedSettings!.hapticFeedback).toBe(true);
    expect(capturedSettings!.scanSound).toBe(true);
    expect(capturedSettings!.duplicateWarning).toBe(true);
  });

  it('existing navigation structure is preserved', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<App />);
      container = result.container;
    });

    expect(container!.textContent).toContain('ScannerScreen');
  });
});
