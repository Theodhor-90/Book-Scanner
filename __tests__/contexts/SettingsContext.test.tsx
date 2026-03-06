/**
 * @jest-environment jsdom
 */

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

import React from 'react';
import { renderHook, act } from '@testing-library/react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SettingsProvider, useSettings } from '../../contexts/SettingsContext';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SettingsProvider>{children}</SettingsProvider>
);

describe('SettingsContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns default values when no stored data', () => {
    const { result } = renderHook(() => useSettings(), { wrapper });

    expect(result.current.hapticFeedback).toBe(true);
    expect(result.current.scanSound).toBe(true);
    expect(result.current.duplicateWarning).toBe(true);
  });

  it('loads stored values on mount', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({ hapticFeedback: false, scanSound: false, duplicateWarning: false }),
    );

    const { result } = renderHook(() => useSettings(), { wrapper });
    await act(async () => {});

    expect(result.current.hapticFeedback).toBe(false);
    expect(result.current.scanSound).toBe(false);
    expect(result.current.duplicateWarning).toBe(false);
  });

  it('falls back to true for missing keys', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({ hapticFeedback: false }),
    );

    const { result } = renderHook(() => useSettings(), { wrapper });
    await act(async () => {});

    expect(result.current.hapticFeedback).toBe(false);
    expect(result.current.scanSound).toBe(true);
    expect(result.current.duplicateWarning).toBe(true);
  });

  it('falls back to true for malformed JSON', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('not valid json{');

    const { result } = renderHook(() => useSettings(), { wrapper });
    await act(async () => {});

    expect(result.current.hapticFeedback).toBe(true);
    expect(result.current.scanSound).toBe(true);
    expect(result.current.duplicateWarning).toBe(true);
    expect(console.error).toHaveBeenCalled();
  });

  it('setHapticFeedback persists to AsyncStorage', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await act(async () => {});

    act(() => {
      result.current.setHapticFeedback(false);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@book-scanner/settings',
      JSON.stringify({ hapticFeedback: false, scanSound: true, duplicateWarning: true }),
    );
  });

  it('setScanSound persists to AsyncStorage', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await act(async () => {});

    act(() => {
      result.current.setScanSound(false);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@book-scanner/settings',
      JSON.stringify({ hapticFeedback: true, scanSound: false, duplicateWarning: true }),
    );
  });

  it('setDuplicateWarning persists to AsyncStorage', async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await act(async () => {});

    act(() => {
      result.current.setDuplicateWarning(false);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@book-scanner/settings',
      JSON.stringify({ hapticFeedback: true, scanSound: true, duplicateWarning: false }),
    );
  });

  it('throws when used outside SettingsProvider', () => {
    expect(() => {
      renderHook(() => useSettings());
    }).toThrow('useSettings must be used within a SettingsProvider');
  });
});
