import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Settings {
  hapticFeedback: boolean;
  scanSound: boolean;
  duplicateWarning: boolean;
}

interface SettingsContextValue extends Settings {
  setHapticFeedback: (value: boolean) => void;
  setScanSound: (value: boolean) => void;
  setDuplicateWarning: (value: boolean) => void;
}

const STORAGE_KEY = '@book-scanner/settings';

const DEFAULT_SETTINGS: Settings = {
  hapticFeedback: true,
  scanSound: true,
  duplicateWarning: true,
};

export const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [hapticFeedback, setHapticFeedbackState] = useState(DEFAULT_SETTINGS.hapticFeedback);
  const [scanSound, setScanSoundState] = useState(DEFAULT_SETTINGS.scanSound);
  const [duplicateWarning, setDuplicateWarningState] = useState(DEFAULT_SETTINGS.duplicateWarning);

  const settingsRef = useRef<Settings>({ ...DEFAULT_SETTINGS });

  useEffect(() => {
    settingsRef.current = { hapticFeedback, scanSound, duplicateWarning };
  }, [hapticFeedback, scanSound, duplicateWarning]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw === null) return;
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed.hapticFeedback === 'boolean') setHapticFeedbackState(parsed.hapticFeedback);
        if (typeof parsed.scanSound === 'boolean') setScanSoundState(parsed.scanSound);
        if (typeof parsed.duplicateWarning === 'boolean') setDuplicateWarningState(parsed.duplicateWarning);
      } catch (e) {
        console.error('Failed to parse settings from AsyncStorage', e);
      }
    });
  }, []);

  const persistSettings = useCallback((newSettings: Settings) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings)).catch((e) => {
      console.error('Failed to write settings to AsyncStorage', e);
    });
  }, []);

  const setHapticFeedback = useCallback((value: boolean) => {
    setHapticFeedbackState(value);
    const newSettings = { ...settingsRef.current, hapticFeedback: value };
    settingsRef.current = newSettings;
    persistSettings(newSettings);
  }, [persistSettings]);

  const setScanSound = useCallback((value: boolean) => {
    setScanSoundState(value);
    const newSettings = { ...settingsRef.current, scanSound: value };
    settingsRef.current = newSettings;
    persistSettings(newSettings);
  }, [persistSettings]);

  const setDuplicateWarning = useCallback((value: boolean) => {
    setDuplicateWarningState(value);
    const newSettings = { ...settingsRef.current, duplicateWarning: value };
    settingsRef.current = newSettings;
    persistSettings(newSettings);
  }, [persistSettings]);

  return (
    <SettingsContext.Provider
      value={{
        hapticFeedback,
        scanSound,
        duplicateWarning,
        setHapticFeedback,
        setScanSound,
        setDuplicateWarning,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
