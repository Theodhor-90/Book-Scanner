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
    Pressable: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('button', { onClick: props.onPress, style: flat, ref, 'data-testid': props.testID }, props.children);
    }),
    FlatList: ({ data, renderItem, keyExtractor, ListEmptyComponent, contentContainerStyle }: any) => {
      const React = require('react');
      if (!data || data.length === 0) {
        return React.createElement('div', { style: contentContainerStyle },
          typeof ListEmptyComponent === 'function' ? React.createElement(ListEmptyComponent) : ListEmptyComponent
        );
      }
      return React.createElement('div', { style: contentContainerStyle },
        data.map((item: any, index: number) => {
          const key = keyExtractor ? keyExtractor(item, index) : index;
          return React.createElement('div', { key }, renderItem({ item }));
        })
      );
    },
    Alert: { alert: jest.fn() },
    Animated: {
      Value: class { _value: number; constructor(v: number) { this._value = v; } setValue() {} },
      View: React.forwardRef((props: any, ref: any) => {
        return React.createElement('div', { ...props, ref });
      }),
      spring: () => ({ start: jest.fn() }),
    },
    PanResponder: { create: () => ({ panHandlers: {} }) },
    StyleSheet: { create: (s: any) => s },
    useColorScheme: () => mockColorScheme,
  };
});

jest.mock('../../storage/scanRepository', () => ({
  getAllScans: jest.fn().mockResolvedValue([
    { id: 'id-1', isbn: '9780306406157', timestamp: '2026-03-06T14:30:00.000Z' },
  ]),
  deleteScan: jest.fn().mockResolvedValue(true),
  clearAllScans: jest.fn().mockResolvedValue(true),
}));

const mockSetOptions = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useNavigation: () => ({ setOptions: mockSetOptions }),
}));

import React from 'react';
import { render, act } from '@testing-library/react';
import { ThemeProvider, lightTheme, darkTheme } from '../../contexts/ThemeContext';
import HistoryScreen from '../../screens/HistoryScreen';
import { getAllScans } from '../../storage/scanRepository';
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

describe('HistoryScreen theme integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockColorScheme = 'light';
    (getAllScans as jest.Mock).mockResolvedValue([
      { id: 'id-1', isbn: '9780306406157', timestamp: '2026-03-06T14:30:00.000Z' },
    ]);
  });

  it('HistoryScreen container uses theme.background in light mode', async () => {
    mockColorScheme = 'light';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const rootDiv = container!.firstElementChild as HTMLElement;
    expect(rootDiv).toBeTruthy();
    expect(rootDiv.style.backgroundColor).toBe(hexToRgb(lightTheme.background));
  });

  it('HistoryScreen container uses theme.background in dark mode', async () => {
    mockColorScheme = 'dark';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const rootDiv = container!.firstElementChild as HTMLElement;
    expect(rootDiv).toBeTruthy();
    expect(rootDiv.style.backgroundColor).toBe(hexToRgb(darkTheme.background));
  });

  it('List item uses theme.surface background in light mode', async () => {
    mockColorScheme = 'light';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const isbnSpan = Array.from(spans).find((el) => el.textContent === '9780306406157');
    expect(isbnSpan).toBeTruthy();
    const itemDiv = isbnSpan!.parentElement as HTMLElement;
    expect(itemDiv.style.backgroundColor).toBe(hexToRgb(lightTheme.surface));
  });

  it('List item uses theme.border for separator in dark mode', async () => {
    mockColorScheme = 'dark';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const isbnSpan = Array.from(spans).find((el) => el.textContent === '9780306406157');
    expect(isbnSpan).toBeTruthy();
    const itemDiv = isbnSpan!.parentElement as HTMLElement;
    expect(itemDiv.style.borderBottomColor).toBe(hexToRgb(darkTheme.border));
  });

  it('ISBN text uses theme.text in light mode', async () => {
    mockColorScheme = 'light';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const isbnSpan = Array.from(spans).find((el) => el.textContent === '9780306406157');
    expect(isbnSpan).toBeTruthy();
    expect(isbnSpan!.style.color).toBe(hexToRgb(lightTheme.text));
  });

  it('Timestamp text uses theme.textSecondary in dark mode', async () => {
    mockColorScheme = 'dark';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const timestampSpan = Array.from(spans).find((el) =>
      el.textContent?.includes(' at ')
    );
    expect(timestampSpan).toBeTruthy();
    expect(timestampSpan!.style.color).toBe(hexToRgb(darkTheme.textSecondary));
  });

  it('Empty state text uses theme.textSecondary in light mode', async () => {
    mockColorScheme = 'light';
    (getAllScans as jest.Mock).mockResolvedValue([]);

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const spans = container!.querySelectorAll('span');
    const emptySpan = Array.from(spans).find((el) => el.textContent === 'No scans yet');
    expect(emptySpan).toBeTruthy();
    expect(emptySpan!.style.color).toBe(hexToRgb(lightTheme.textSecondary));
  });

  it('SwipeableRow delete action uses theme.destructive background', async () => {
    mockColorScheme = 'dark';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const buttons = container!.querySelectorAll('button');
    const deleteButton = Array.from(buttons).find((el) => el.textContent === 'Delete');
    expect(deleteButton).toBeTruthy();
    expect(deleteButton!.style.backgroundColor).toBe(hexToRgb(darkTheme.destructive));
  });

  it('SwipeableRow delete text uses theme.background color', async () => {
    mockColorScheme = 'light';

    let container: HTMLElement;
    await act(async () => {
      const result = renderWithTheme(<HistoryScreen />);
      container = result.container;
    });

    const buttons = container!.querySelectorAll('button');
    const deleteButton = Array.from(buttons).find((el) => el.textContent === 'Delete');
    expect(deleteButton).toBeTruthy();
    const deleteSpan = deleteButton!.querySelector('span') as HTMLElement;
    expect(deleteSpan).toBeTruthy();
    expect(deleteSpan.style.color).toBe(hexToRgb(lightTheme.background));
  });

  it('Clear All header button uses theme.destructive in dark mode', async () => {
    mockColorScheme = 'dark';

    await act(async () => {
      renderWithTheme(<HistoryScreen />);
    });

    const setOptionsCall = mockSetOptions.mock.calls.find(
      (call: any[]) => call[0].headerRight !== undefined
    );
    expect(setOptionsCall).toBeTruthy();

    const headerRightFn = setOptionsCall[0].headerRight;

    let headerContainer: HTMLElement;
    await act(async () => {
      const result = render(<ThemeProvider>{headerRightFn()}</ThemeProvider>);
      headerContainer = result.container;
    });

    const spans = headerContainer!.querySelectorAll('span');
    const clearAllSpan = Array.from(spans).find((el) => el.textContent === 'Clear All');
    expect(clearAllSpan).toBeTruthy();
    expect(clearAllSpan!.style.color).toBe(hexToRgb(darkTheme.destructive));
  });

  it('No hardcoded color literals remain in History screen source files', () => {
    const sourceFiles = [
      'screens/HistoryScreen.tsx',
      'components/SwipeableRow.tsx',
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
