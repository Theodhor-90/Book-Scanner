/**
 * @jest-environment jsdom
 */

let mockColorScheme: 'light' | 'dark' | null = 'light';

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
    ScrollView: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('div', { ...props, style: flat, ref });
    }),
    Switch: (props: any) => {
      return React.createElement('input', {
        type: 'checkbox',
        checked: props.value,
        onChange: () => props.onValueChange?.(!props.value),
        'data-trackcolor-true': props.trackColor?.true,
        'data-trackcolor-false': props.trackColor?.false,
      });
    },
    StyleSheet: { create: (s: any) => s },
    useColorScheme: () => mockColorScheme,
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

import React from 'react';
import { render } from '@testing-library/react';
import { ThemeProvider, lightTheme, darkTheme } from '../../contexts/ThemeContext';
import SettingsScreen from '../../screens/SettingsScreen';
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

describe('SettingsScreen theme integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockColorScheme = 'light';
  });

  it('ScrollView uses theme.background in light mode', () => {
    mockColorScheme = 'light';
    const { container } = renderWithTheme(<SettingsScreen />);
    const rootDiv = container.firstElementChild as HTMLElement;
    expect(rootDiv).toBeTruthy();
    expect(rootDiv.style.backgroundColor).toBe(hexToRgb(lightTheme.background));
  });

  it('ScrollView uses theme.background in dark mode', () => {
    mockColorScheme = 'dark';
    const { container } = renderWithTheme(<SettingsScreen />);
    const rootDiv = container.firstElementChild as HTMLElement;
    expect(rootDiv).toBeTruthy();
    expect(rootDiv.style.backgroundColor).toBe(hexToRgb(darkTheme.background));
  });

  it('Section header uses theme.textSecondary in light mode', () => {
    mockColorScheme = 'light';
    const { container } = renderWithTheme(<SettingsScreen />);
    const spans = container.querySelectorAll('span');
    const headerSpan = Array.from(spans).find((el) => el.textContent === 'Scan Preferences');
    expect(headerSpan).toBeTruthy();
    expect(headerSpan!.style.color).toBe(hexToRgb(lightTheme.textSecondary));
  });

  it('Section header uses theme.textSecondary in dark mode', () => {
    mockColorScheme = 'dark';
    const { container } = renderWithTheme(<SettingsScreen />);
    const spans = container.querySelectorAll('span');
    const headerSpan = Array.from(spans).find((el) => el.textContent === 'Scan Preferences');
    expect(headerSpan).toBeTruthy();
    expect(headerSpan!.style.color).toBe(hexToRgb(darkTheme.textSecondary));
  });

  it('Row label uses theme.text in light mode', () => {
    mockColorScheme = 'light';
    const { container } = renderWithTheme(<SettingsScreen />);
    const spans = container.querySelectorAll('span');
    const labelSpan = Array.from(spans).find((el) => el.textContent === 'Haptic Feedback');
    expect(labelSpan).toBeTruthy();
    expect(labelSpan!.style.color).toBe(hexToRgb(lightTheme.text));
  });

  it('Row label uses theme.text in dark mode', () => {
    mockColorScheme = 'dark';
    const { container } = renderWithTheme(<SettingsScreen />);
    const spans = container.querySelectorAll('span');
    const labelSpan = Array.from(spans).find((el) => el.textContent === 'Haptic Feedback');
    expect(labelSpan).toBeTruthy();
    expect(labelSpan!.style.color).toBe(hexToRgb(darkTheme.text));
  });

  it('Row subtitle uses theme.textSecondary in dark mode', () => {
    mockColorScheme = 'dark';
    const { container } = renderWithTheme(<SettingsScreen />);
    const spans = container.querySelectorAll('span');
    const subtitleSpan = Array.from(spans).find((el) => el.textContent === 'Vibrate on successful scan');
    expect(subtitleSpan).toBeTruthy();
    expect(subtitleSpan!.style.color).toBe(hexToRgb(darkTheme.textSecondary));
  });

  it('Row border uses theme.border in light mode', () => {
    mockColorScheme = 'light';
    const { container } = renderWithTheme(<SettingsScreen />);
    const divs = container.querySelectorAll('div');
    const rowDiv = Array.from(divs).find((el) => el.style.borderBottomColor !== '');
    expect(rowDiv).toBeTruthy();
    expect(rowDiv!.style.borderBottomColor).toBe(hexToRgb(lightTheme.border));
  });

  it('Row border uses theme.border in dark mode', () => {
    mockColorScheme = 'dark';
    const { container } = renderWithTheme(<SettingsScreen />);
    const divs = container.querySelectorAll('div');
    const rowDiv = Array.from(divs).find((el) => el.style.borderBottomColor !== '');
    expect(rowDiv).toBeTruthy();
    expect(rowDiv!.style.borderBottomColor).toBe(hexToRgb(darkTheme.border));
  });

  it('Switch uses theme.accent for active track color', () => {
    mockColorScheme = 'light';
    const { container } = renderWithTheme(<SettingsScreen />);
    const switches = container.querySelectorAll('input[type="checkbox"]');
    expect(switches.length).toBe(3);
    for (const sw of Array.from(switches)) {
      expect(sw.getAttribute('data-trackcolor-true')).toBe(lightTheme.accent);
    }
  });

  it('No hardcoded color literals remain in Settings screen source', () => {
    const filePath = path.resolve(__dirname, '../../', 'screens/SettingsScreen.tsx');
    const content = fs.readFileSync(filePath, 'utf-8');
    const colorPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/;

    const lines = content.split('\n');
    for (const line of lines) {
      if (line.includes('import') || line.includes('//')) continue;
      expect(line).not.toMatch(colorPattern);
    }
  });
});
