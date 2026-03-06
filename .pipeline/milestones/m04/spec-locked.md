# Milestone 4: Settings & Theming

## Goal

Implement the settings screen with user preference toggles for haptic feedback, scan sound, and duplicate ISBN warning, persist those preferences to AsyncStorage, expose them via a React context/hook for consumption across the app, and add a system-aware light/dark theme system using the Appearance API that applies color tokens to all screens, tab bar, and overlay elements — completing the v1 feature set with a polished, theme-consistent UI.

## Scope

- Replace the Settings placeholder screen with grouped toggle controls: haptic feedback (on/off), scan sound (on/off), duplicate ISBN warning (on/off)
- Persist all user preferences to AsyncStorage so they survive app restarts
- Provide a context/hook so the Scanner, History, and Settings screens can read current settings values
- Implement a theme system that follows the device's light/dark mode setting via the React Native Appearance API
- Define color tokens for both light and dark themes: background, surface, text, textSecondary, accent, destructive, border, badgeBackground
- Apply theme tokens to all screens: scanner overlay elements, history list, settings controls, and tab bar
- Style tab bar with Ionicons from @expo/vector-icons and active/inactive states
- Add a solid-color app icon featuring the letter "B" and a matching solid-color splash screen, both configured via Expo's built-in app.json asset fields
- Ensure consistent spacing and typography using an 8px spacing grid and a fixed type scale (14/16/20/24px)
- Handle edge cases: very long ISBN lists, rapid scanning, and app backgrounding during scan

## Phases

### Phase 1: Settings Screen

Replace the current Settings placeholder with a fully functional settings screen. Build a `SettingsContext` provider with a `useSettings` hook that reads/writes preferences to AsyncStorage. The three toggles — haptic feedback, scan sound, and duplicate ISBN warning — each default to on. The context/hook must be available to all screens so that scanner behavior can read the current preference values.

### Phase 2: Theming

Implement a theme system driven by the device's light/dark mode setting using the React Native Appearance API. Define the following color tokens for both light and dark themes: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`. Create a theme context/hook that provides the current token set and re-renders consumers when the device theme changes. Apply theme tokens to all screens — scanner overlay elements, history list, settings controls — and to the tab bar. Replace every hardcoded color value in the codebase with the corresponding theme token.

### Phase 3: UI Polish

Install `@expo/vector-icons` and add Ionicons to the tab bar: `scan-outline`/`scan` for Scanner, `time-outline`/`time` for History, `settings-outline`/`settings` for Settings (outline for inactive, filled for active). Create a solid-color app icon with the letter "B" centered on an accent-colored background, and a matching solid-color splash screen, both configured via the `icon` and `splash` fields in app.json. Adopt an 8px spacing grid (8, 16, 24, 32) and a type scale of 14px (captions/timestamps), 16px (body), 20px (section headers), 24px (screen titles) across all three screens. Handle edge cases: very long ISBN lists scrolling smoothly via FlatList windowing, rapid scanning not degrading performance, and app backgrounding/foregrounding not causing camera errors.

## Exit Criteria

1. All three setting toggles (haptic feedback, scan sound, duplicate ISBN warning) work and persist across app restarts
2. Disabling haptic feedback, scan sound, or duplicate ISBN warning is immediately reflected in scanner behavior
3. App correctly switches between light and dark themes when the device setting changes
4. All screens use theme tokens — no hardcoded colors remain in any screen or component
5. Tab bar has Ionicons with distinct active/inactive states
6. Splash screen displays on app launch
7. App handles backgrounding and foregrounding without camera errors
8. Spacing follows the 8px grid and font sizes use the defined type scale across all screens

## Dependencies

- **Milestone 3 (Persistence & History)** — must be complete, providing the AsyncStorage-based scan repository, functional History screen, and Scanner-Storage integration
- **Milestone 2 (Scanning & Feedback)** — scan feedback system (haptics, sound, toast) and duplicate detection logic must exist so the settings context can be consumed by those features
- **Milestone 1 (Foundation)** — navigation shell with three-tab layout and camera viewfinder must be in place
- **expo-haptics** and **expo-av** — already installed from Milestone 2
- **React Native Appearance API** — available in the current React Native/Expo version