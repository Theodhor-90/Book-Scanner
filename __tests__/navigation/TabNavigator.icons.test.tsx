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

const screenOptionsMap: Record<string, any> = {};

jest.mock('@react-navigation/bottom-tabs', () => {
  const React = require('react');
  return {
    createBottomTabNavigator: () => ({
      Navigator: (props: any) =>
        React.createElement('div', { 'data-testid': 'tab-navigator' }, props.children),
      Screen: (props: any) => {
        screenOptionsMap[props.name] = props.options;
        return React.createElement('div', { 'data-testid': `screen-${props.name}` });
      },
    }),
  };
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  return {
    Ionicons: (props: any) =>
      React.createElement('span', {
        'data-icon-name': props.name,
        'data-icon-size': props.size,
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
import { ThemeProvider } from '../../contexts/ThemeContext';
import TabNavigator from '../../navigation/TabNavigator';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

function getIconProps(tabName: string, focused: boolean) {
  const options = screenOptionsMap[tabName];
  const element = options.tabBarIcon({ color: '#000', focused, size: 24 });
  return element.props;
}

describe('TabNavigator tab bar icons', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockColorScheme = 'light';
    Object.keys(screenOptionsMap).forEach((k) => delete screenOptionsMap[k]);
    renderWithTheme(<TabNavigator />);
  });

  it('Scanner tab icon is "scan" when focused', () => {
    expect(getIconProps('Scanner', true).name).toBe('scan');
  });

  it('Scanner tab icon is "scan-outline" when not focused', () => {
    expect(getIconProps('Scanner', false).name).toBe('scan-outline');
  });

  it('History tab icon is "time" when focused', () => {
    expect(getIconProps('History', true).name).toBe('time');
  });

  it('History tab icon is "time-outline" when not focused', () => {
    expect(getIconProps('History', false).name).toBe('time-outline');
  });

  it('Settings tab icon is "settings" when focused', () => {
    expect(getIconProps('Settings', true).name).toBe('settings');
  });

  it('Settings tab icon is "settings-outline" when not focused', () => {
    expect(getIconProps('Settings', false).name).toBe('settings-outline');
  });
});
