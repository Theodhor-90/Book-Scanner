Now I have everything I need. Here's the milestone specification:

# Milestone 4: Settings & Theming

## Goal

Implement the settings screen with user preference toggles for haptic feedback, scan sound, and duplicate ISBN warning, persist those preferences to AsyncStorage, expose them via a React context/hook for consumption across the app, and add a system-aware light/dark theme system using the Appearance API that applies color tokens to all screens, tab bar, and overlay elements — completing the v1 feature set with a polished, theme-consistent UI.

## Scope

- Replace the Settings placeholder screen with grouped toggle controls: haptic feedback (on/off), scan sound (on/off), duplicate ISBN warning (on/off)
- Persist all user preferences to AsyncStorage so they survive app restarts
- Provide a context/hook so the Scanner, History, and Settings screens can read current settings values
- Implement a theme system that follows the device's light/dark mode setting via the React Native Appearance API
- Define color tokens for both light and dark themes (background, surface, text, accent, etc.)
- Apply theme tokens to all screens: scanner overlay elements, history list, settings controls, and tab bar
- Style tab bar icons and labels with active/inactive states
- Add a minimal app icon and splash screen
- Ensure consistent spacing and typography across all three screens
- Handle edge cases: very long ISBN lists, rapid scanning, and app backgrounding during scan

## Phases

### Phase 1: Settings Screen

Replace the current `SettingsScreen.tsx` placeholder with a fully functional settings screen. Build a `SettingsContext` provider with a `useSettings` hook that reads/writes preferences to AsyncStorage. The three toggles — haptic feedback, scan sound, and duplicate ISBN warning — each default to on. Wire the existing `useScanFeedback` hook and `duplicateWarning.ts` utility to read from the settings context instead of their current hardcoded values, so toggling a setting is immediately reflected in scanner behavior.

### Phase 2: Theming

Implement a theme system driven by the device's light/dark mode setting using the React Native Appearance API. Define a set of color tokens (background, surface, text, accent, etc.) for both light and dark themes. Create a theme context/hook that provides the current token set. Apply theme tokens to all screens — scanner overlay elements, history list, settings controls — and to the tab bar. Ensure no hardcoded color values remain in any screen or component.

### Phase 3: UI Polish

Style the tab bar with appropriate icons and distinct active/inactive states. Add a minimal app icon and splash screen configuration. Ensure consistent spacing and typography across all three screens. Handle edge cases: very long ISBN lists scrolling smoothly, rapid scanning not degrading performance, and app backgrounding/foregrounding not causing camera errors.

## Exit Criteria

1. All three setting toggles (haptic feedback, scan sound, duplicate ISBN warning) work and persist across app restarts
2. Disabling haptic feedback, scan sound, or duplicate ISBN warning is immediately reflected in scanner behavior
3. App correctly switches between light and dark themes when the device setting changes
4. All screens use theme tokens — no hardcoded colors
5. Tab bar has appropriate icons and active/inactive states
6. Splash screen displays on app launch
7. App handles backgrounding and foregrounding without camera errors

## Dependencies

- **Milestone 3 (Persistence & History)** — must be complete, providing the AsyncStorage-based scan repository, functional History screen, and Scanner-Storage integration
- **Milestone 2 (Scanning & Feedback)** — `useScanFeedback` hook and `duplicateWarning.ts` must exist so Phase 1 can wire them to the new settings context
- **Milestone 1 (Foundation)** — navigation shell with three-tab layout and camera viewfinder must be in place
- **expo-haptics** and **expo-av** — already installed from Milestone 2
- **React Native Appearance API** — available in the current React Native/Expo version