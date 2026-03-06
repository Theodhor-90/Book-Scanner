# Phase 1: Settings Screen — Specification

## Goal

Replace the current Settings placeholder screen with a fully functional settings screen containing grouped toggle controls for haptic feedback, scan sound, and duplicate ISBN warning, backed by a `SettingsContext` provider and `useSettings` hook that persists all preferences to AsyncStorage and exposes them to all screens so scanner behavior reads current preference values in real time.

## Design Decisions

- **React Context + Hook pattern for settings distribution**: A `SettingsContext` with a `SettingsProvider` wrapper and a `useSettings` consumer hook is the standard React pattern for cross-screen shared state. This avoids prop-drilling through navigation and keeps consumption simple — any screen calls `useSettings()` to read or write preferences.
- **AsyncStorage for preference persistence**: The app already uses AsyncStorage for scan history (Milestone 3). Using the same storage mechanism for preferences keeps the dependency surface minimal and avoids introducing a new persistence layer.
- **All toggles default to `true` (on)**: On first launch, when no stored preferences exist, all three settings — haptic feedback, scan sound, duplicate ISBN warning — default to enabled. This ensures the full scan feedback experience is active out of the box.
- **Immediate write-on-toggle**: Each toggle change is persisted to AsyncStorage immediately rather than requiring an explicit save action, matching standard mobile settings UX.
- **Graceful handling of missing keys**: On app start, if AsyncStorage returns `null` for any preference key, the context falls back to the default `true` value without error.

## Tasks

1. **Create SettingsContext and useSettings hook** — Define the `SettingsContext` React context, `SettingsProvider` component, and `useSettings` hook. The provider manages three boolean state values (hapticFeedback, scanSound, duplicateWarning), loads initial values from AsyncStorage on mount, exposes current values and setter functions through the hook, and writes each change to AsyncStorage on toggle. Handle missing/null keys by defaulting to `true`.

2. **Wire SettingsProvider into the app root** — Wrap the app's component tree with `SettingsProvider` so the context is available to all screens (Scanner, History, Settings). Verify that `useSettings()` returns the correct default values from any screen.

3. **Build the Settings screen UI** — Replace the Settings placeholder with a screen containing three labeled toggle rows (haptic feedback, scan sound, duplicate ISBN warning), each wired to the corresponding `useSettings` setter. Group the toggles visually as a cohesive controls section.

4. **Connect scanner feedback to settings** — Update the scanner's existing haptic feedback (expo-haptics), scan sound (expo-av), and duplicate ISBN warning logic to read from `useSettings()` and skip the corresponding feedback when its setting is disabled. Verify that toggling a setting is immediately reflected in scanner behavior without restarting the app.

5. **Verify persistence across restarts** — Confirm that toggling any setting, closing the app, and reopening it restores the previously saved preference state from AsyncStorage. Confirm that a fresh install with no stored keys defaults all three toggles to on.

## Exit Criteria

1. All three setting toggles (haptic feedback, scan sound, duplicate ISBN warning) render on the Settings screen and are interactive
2. Toggle states persist across app restarts via AsyncStorage
3. All three toggles default to on when no stored preferences exist (first launch)
4. Disabling haptic feedback stops haptic pulses on scan without affecting sound or toast
5. Disabling scan sound stops the confirmation sound on scan without affecting haptics or toast
6. Disabling duplicate ISBN warning stops the duplicate warning check against full scan history
7. `useSettings()` returns correct current values from any screen in the app

## Dependencies

- **Milestone 1 (Foundation)** — navigation shell with three-tab layout including the Settings placeholder screen
- **Milestone 2 (Scanning & Feedback)** — scan feedback system (haptics via expo-haptics, sound via expo-av, toast) and duplicate detection logic must exist so this phase can wire settings into those code paths
- **Milestone 3 (Persistence & History)** — AsyncStorage-based scan repository and Scanner-Storage integration must be complete

## Artifacts

- `src/contexts/SettingsContext.tsx` — SettingsContext, SettingsProvider, and useSettings hook
- `src/screens/SettingsScreen.tsx` — replacement of the placeholder with functional toggle UI
- `App.tsx` (or app root layout file) — modified to wrap component tree with SettingsProvider
- `src/screens/ScannerScreen.tsx` (or equivalent scanner feedback module) — modified to conditionally execute haptic, sound, and duplicate-warning logic based on settings values