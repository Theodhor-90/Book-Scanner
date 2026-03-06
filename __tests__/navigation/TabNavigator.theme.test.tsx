/**
 * @jest-environment jsdom
 */

let mockColorScheme: 'light' | 'dark' | null = 'light';

jest.mock('react-native', () => {
  const React = require('react');
  return {
    View: React.forwardRef((props: any, ref: any) =>
      React.createElement('div', { ...props, ref }),
    ),
    Text: React.forwardRef((props: any, ref: any) =>
      React.createElement('span', { ...props, ref }),
    ),
    StyleSheet: { create: (s: any) => s },
    useColorScheme: () => mockColorScheme,
  };
});

let capturedScreenOptions: any = null;

jest.mock('@react-navigation/bottom-tabs', () => {
  const React = require('react');
  return {
    createBottomTabNavigator: () => ({
      Navigator: (props: any) => {
        capturedScreenOptions = props.screenOptions;
        return React.createElement(
          'div',
          { 'data-testid': 'tab-navigator' },
          props.children,
        );
      },
      Screen: (props: any) =>
        React.createElement('div', { 'data-testid': `screen-${props.name}` }),
    }),
  };
});

jest.mock('../../screens/ScannerScreen', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('div') };
});

jest.mock('../../screens/HistoryScreen', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('div') };
});

jest.mock('../../screens/SettingsScreen', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('div') };
});

import React from 'react';
import { render } from '@testing-library/react';
import { ThemeProvider, lightTheme, darkTheme } from '../../contexts/ThemeContext';
import TabNavigator from '../../navigation/TabNavigator';
import fs from 'fs';
import path from 'path';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('TabNavigator theme integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockColorScheme = 'light';
    capturedScreenOptions = null;
  });

  it('tabBarActiveTintColor uses theme.accent in light mode', () => {
    mockColorScheme = 'light';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarActiveTintColor).toBe(lightTheme.accent);
  });

  it('tabBarActiveTintColor uses theme.accent in dark mode', () => {
    mockColorScheme = 'dark';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarActiveTintColor).toBe(darkTheme.accent);
  });

  it('tabBarInactiveTintColor uses theme.textSecondary in light mode', () => {
    mockColorScheme = 'light';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarInactiveTintColor).toBe(lightTheme.textSecondary);
  });

  it('tabBarInactiveTintColor uses theme.textSecondary in dark mode', () => {
    mockColorScheme = 'dark';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarInactiveTintColor).toBe(darkTheme.textSecondary);
  });

  it('tabBarStyle.backgroundColor uses theme.surface in light mode', () => {
    mockColorScheme = 'light';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarStyle.backgroundColor).toBe(lightTheme.surface);
  });

  it('tabBarStyle.backgroundColor uses theme.surface in dark mode', () => {
    mockColorScheme = 'dark';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarStyle.backgroundColor).toBe(darkTheme.surface);
  });

  it('tabBarStyle.borderTopColor uses theme.border in light mode', () => {
    mockColorScheme = 'light';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarStyle.borderTopColor).toBe(lightTheme.border);
  });

  it('tabBarStyle.borderTopColor uses theme.border in dark mode', () => {
    mockColorScheme = 'dark';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarStyle.borderTopColor).toBe(darkTheme.border);
  });

  it('active and inactive tint colors are distinct', () => {
    mockColorScheme = 'light';
    renderWithTheme(<TabNavigator />);
    expect(capturedScreenOptions.tabBarActiveTintColor).not.toBe(
      capturedScreenOptions.tabBarInactiveTintColor,
    );
  });

  it('No hardcoded color literals remain in any screen, component, or navigation file', () => {
    const projectRoot = path.resolve(__dirname, '../../');
    const dirs = ['screens', 'components', 'navigation'];
    const colorPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/;

    for (const dir of dirs) {
      const dirPath = path.join(projectRoot, dir);
      if (!fs.existsSync(dirPath)) continue;

      const files = fs.readdirSync(dirPath).filter((f: string) => f.endsWith('.tsx') || f.endsWith('.ts'));
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (line.includes('import') || line.includes('//')) continue;
          expect({ file: `${dir}/${file}`, line: i + 1, content: line }).toEqual(
            expect.not.objectContaining({ content: expect.stringMatching(colorPattern) }),
          );
        }
      }
    }
  });
});
