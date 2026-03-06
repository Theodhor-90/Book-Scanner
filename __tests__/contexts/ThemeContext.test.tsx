/**
 * @jest-environment jsdom
 */

let mockColorScheme: 'light' | 'dark' | null = 'light';
jest.mock('react-native', () => ({
  useColorScheme: () => mockColorScheme,
}));

import React from 'react';
import { renderHook } from '@testing-library/react';
import { ThemeProvider, useTheme, lightTheme, darkTheme } from '../../contexts/ThemeContext';

const THEME_KEYS = [
  'background', 'surface', 'text', 'textSecondary',
  'accent', 'destructive', 'border', 'badgeBackground',
];

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('ThemeContext', () => {
  beforeEach(() => {
    mockColorScheme = 'light';
  });

  it('lightTheme has all eight token properties', () => {
    for (const key of THEME_KEYS) {
      expect(typeof (lightTheme as unknown as Record<string, unknown>)[key]).toBe('string');
    }
    expect(Object.keys(lightTheme)).toHaveLength(THEME_KEYS.length);
  });

  it('darkTheme has all eight token properties', () => {
    for (const key of THEME_KEYS) {
      expect(typeof (darkTheme as unknown as Record<string, unknown>)[key]).toBe('string');
    }
    expect(Object.keys(darkTheme)).toHaveLength(THEME_KEYS.length);
  });

  it('useTheme returns light theme when colorScheme is light', () => {
    mockColorScheme = 'light';
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).toEqual(lightTheme);
  });

  it('useTheme returns dark theme when colorScheme is dark', () => {
    mockColorScheme = 'dark';
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).toEqual(darkTheme);
  });

  it('useTheme defaults to light theme when colorScheme is null', () => {
    mockColorScheme = null;
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).toEqual(lightTheme);
  });

  it('useTheme returns a valid theme outside provider', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current).toEqual(lightTheme);
  });
});
