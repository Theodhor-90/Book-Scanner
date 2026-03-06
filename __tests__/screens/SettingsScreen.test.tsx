/**
 * @jest-environment jsdom
 */

const mockUseSettings = jest.fn();

jest.mock('react-native', () => ({
  View: 'div',
  Text: 'span',
  ScrollView: 'div',
  Switch: ({ value, onValueChange, ...rest }: any) => {
    const React = require('react');
    return React.createElement('input', {
      type: 'checkbox',
      checked: value,
      onChange: () => onValueChange(!value),
      ...rest,
    });
  },
  StyleSheet: { create: (s: any) => s },
}));

jest.mock('../../contexts/SettingsContext', () => ({
  useSettings: () => mockUseSettings(),
}));

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SettingsScreen from '../../screens/SettingsScreen';

function defaultSettings(overrides: Record<string, any> = {}) {
  return {
    hapticFeedback: true,
    scanSound: true,
    duplicateWarning: true,
    setHapticFeedback: jest.fn(),
    setScanSound: jest.fn(),
    setDuplicateWarning: jest.fn(),
    ...overrides,
  };
}

describe('SettingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSettings.mockReturnValue(defaultSettings());
  });

  it('renders section header', () => {
    render(<SettingsScreen />);
    expect(screen.getByText('Scan Preferences')).toBeTruthy();
  });

  it('renders all three toggle labels', () => {
    render(<SettingsScreen />);
    expect(screen.getByText('Haptic Feedback')).toBeTruthy();
    expect(screen.getByText('Scan Sound')).toBeTruthy();
    expect(screen.getByText('Duplicate ISBN Warning')).toBeTruthy();
  });

  it('renders all three subtitle descriptions', () => {
    render(<SettingsScreen />);
    expect(screen.getByText('Vibrate on successful scan')).toBeTruthy();
    expect(screen.getByText('Play sound on successful scan')).toBeTruthy();
    expect(screen.getByText('Warn when scanning a previously scanned ISBN')).toBeTruthy();
  });

  it('toggle switches reflect current settings values', () => {
    const settings = defaultSettings({
      hapticFeedback: false,
      scanSound: true,
      duplicateWarning: false,
    });
    mockUseSettings.mockReturnValue(settings);

    render(<SettingsScreen />);
    const checkboxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
    expect(checkboxes).toHaveLength(3);
    expect(checkboxes[0].checked).toBe(false);
    expect(checkboxes[1].checked).toBe(true);
    expect(checkboxes[2].checked).toBe(false);
  });

  it('toggling haptic feedback calls setHapticFeedback', () => {
    const settings = defaultSettings({ hapticFeedback: true });
    mockUseSettings.mockReturnValue(settings);

    render(<SettingsScreen />);
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(settings.setHapticFeedback).toHaveBeenCalledWith(false);
  });

  it('toggling scan sound calls setScanSound', () => {
    const settings = defaultSettings({ scanSound: true });
    mockUseSettings.mockReturnValue(settings);

    render(<SettingsScreen />);
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[1]);
    expect(settings.setScanSound).toHaveBeenCalledWith(false);
  });

  it('toggling duplicate warning calls setDuplicateWarning', () => {
    const settings = defaultSettings({ duplicateWarning: true });
    mockUseSettings.mockReturnValue(settings);

    render(<SettingsScreen />);
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[2]);
    expect(settings.setDuplicateWarning).toHaveBeenCalledWith(false);
  });
});
