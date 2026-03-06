import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

export interface Theme {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  accent: string;
  destructive: string;
  border: string;
  badgeBackground: string;
}

export const lightTheme: Theme = {
  background: '#FFFFFF',
  surface: '#F2F2F7',
  text: '#000000',
  textSecondary: '#666666',
  accent: '#007AFF',
  destructive: '#FF3B30',
  border: '#EEEEEE',
  badgeBackground: 'rgba(0, 0, 0, 0.6)',
};

export const darkTheme: Theme = {
  background: '#000000',
  surface: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#ABABAB',
  accent: '#0A84FF',
  destructive: '#FF453A',
  border: '#38383A',
  badgeBackground: 'rgba(255, 255, 255, 0.3)',
};

export const ThemeContext = createContext<Theme>(lightTheme);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const theme = useMemo(
    () => (colorScheme === 'dark' ? darkTheme : lightTheme),
    [colorScheme],
  );

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
