/**
 * @jest-environment jsdom
 */

let mockColorScheme: 'light' | 'dark' | null = 'light';
let mockPermissionStatus = 'granted';

function flattenStyle(style: any): Record<string, any> {
  if (!style) return {};
  if (Array.isArray(style)) {
    return style.reduce((acc: any, s: any) => ({ ...acc, ...flattenStyle(s) }), {});
  }
  return style;
}

jest.mock('react-native', () => {
  const React = require('react');
  return {
    View: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('div', { ...props, style: flat, ref, 'data-testid': props.testID });
    }),
    Text: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('span', { ...props, style: flat, ref });
    }),
    Pressable: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('button', { style: flat, ref, 'data-testid': props.testID }, props.children);
    }),
    Linking: { openSettings: jest.fn() },
    StyleSheet: {
      create: (s: any) => s,
      absoluteFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
      absoluteFillObject: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    },
    useColorScheme: () => mockColorScheme,
    AppState: {
      currentState: 'active',
      addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    },
  };
});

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

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useIsFocused: () => true,
}));

jest.mock('../../hooks/useCameraPermissionFlow', () => ({
  useCameraPermissionFlow: () => ({ permissionStatus: mockPermissionStatus }),
}));

jest.mock('../../hooks/useScanFeedback', () => ({
  useScanFeedback: () => ({ triggerFeedback: jest.fn() }),
}));

jest.mock('../../hooks/useIsbnScanner', () => ({
  useIsbnScanner: () => ({ processBarcode: jest.fn() }),
}));

jest.mock('react-native-vision-camera', () => ({
  Camera: () => null,
  useCameraDevice: () => ({ id: 'back' }),
  useCodeScanner: () => ({}),
}));

jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const component = () => React.createElement('div');
  component.show = jest.fn();
  return component;
});

import React from 'react';
import { render, act } from '@testing-library/react';
import { ThemeProvider, lightTheme, darkTheme } from '../../contexts/ThemeContext';
import ScannerScreen from '../../screens/ScannerScreen';
import fs from 'fs';
import path from 'path';

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('ScannerScreen theme integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockColorScheme = 'light';
    mockPermissionStatus = 'granted';
  });

  it('PermissionDeniedFallback uses theme.textSecondary for message text in light mode', async () => {
    mockColorScheme = 'light';
    mockPermissionStatus = 'denied';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<ScannerScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const messageSpan = Array.from(spans).find((el) =>
      el.textContent?.includes('Camera access is required')
    );
    expect(messageSpan).toBeTruthy();
    expect(messageSpan!.style.color).toBe(hexToRgb(lightTheme.textSecondary));
  });

  it('PermissionDeniedFallback uses theme.accent for button background in dark mode', async () => {
    mockColorScheme = 'dark';
    mockPermissionStatus = 'denied';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<ScannerScreen />);
      container = result.container;
    });

    const buttons = container!.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);
    const button = buttons[0];
    expect(button.style.backgroundColor).toBe(hexToRgb(darkTheme.accent));
  });

  it('ScanCounterBadge uses theme.badgeBackground in light mode', async () => {
    mockColorScheme = 'light';
    mockPermissionStatus = 'granted';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<ScannerScreen />);
      container = result.container;
    });

    const allDivs = container!.querySelectorAll('div');
    const badgeDiv = Array.from(allDivs).find((el) =>
      el.style.backgroundColor === lightTheme.badgeBackground
    );
    expect(badgeDiv).toBeTruthy();
  });

  it('ScanCounterBadge uses theme.background for text color in dark mode', async () => {
    mockColorScheme = 'dark';
    mockPermissionStatus = 'granted';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<ScannerScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const badgeText = Array.from(spans).find((el) =>
      el.textContent === '0'
    );
    expect(badgeText).toBeTruthy();
    expect(badgeText!.style.color).toBe(hexToRgb(darkTheme.background));
  });

  it('ScannerScreen root view uses theme.background', async () => {
    mockColorScheme = 'dark';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<ScannerScreen />);
      container = result.container;
    });

    const rootDiv = container!.firstElementChild as HTMLElement;
    expect(rootDiv).toBeTruthy();
    expect(rootDiv.style.backgroundColor).toBe(hexToRgb(darkTheme.background));
  });

  it('no hardcoded color literals remain in Scanner screen source files', () => {
    const sourceFiles = [
      'screens/ScannerScreen.tsx',
      'components/PermissionDeniedFallback.tsx',
      'components/ScanCounterBadge.tsx',
      'components/CameraViewfinder.tsx',
    ];

    const colorPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/;

    for (const file of sourceFiles) {
      const filePath = path.resolve(__dirname, '../../', file);
      const content = fs.readFileSync(filePath, 'utf-8');

      const lines = content.split('\n');
      for (const line of lines) {
        if (line.includes('import') || line.includes('//')) continue;
        expect(line).not.toMatch(colorPattern);
      }
    }
  });
});
