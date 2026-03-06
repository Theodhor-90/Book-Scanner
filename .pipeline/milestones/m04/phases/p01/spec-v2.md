# Phase 1: Settings Screen — Specification

## Goal

Replace the current Settings placeholder screen with a fully functional settings screen containing grouped toggle controls for haptic feedback, scan sound, and duplicate ISBN warning, backed by a `SettingsContext` provider and `useSettings` hook that persists all preferences to AsyncStorage and exposes them to all screens so scanner behavior reads current preference values in real time.

## Design Decisions

- **React Context + Hook pattern for settings distribution**: A `SettingsContext` with a `SettingsProvider` wrapper and a `useSettings` consumer hook is the standard React pattern for cross-screen shared state. This avoids prop-drilling through navigation and keeps consumption simple — any screen calls `useSettings()` to read or write preferences.
- **AsyncStorage for preference persistence**: The app already uses AsyncStorage for scan history (Milestone 3). Using the same storage mechanism for preferences keeps the dependency surface minimal and avoids introducing a new persistence layer.
- **All toggles default to `true` (on)**: On first launch, when no stored preferences exist, all three settings — haptic feedback, scan sound, duplicate ISBN warning — default to enabled. This ensures the full scan feedback experience is active out of the box.
- **Immediate write-on-toggle**: Each toggle change is persisted to AsyncStorage immediately rather than requiring an explicit save action, matching standard mobile settings UX.
- **Graceful handling of missing keys**: On app start, if AsyncStorage returns `null` for any preference key, the context falls back to the default `true` value without error.
- **Render children immediately with defaults**: The `SettingsProvider` renders its children immediately using the default values (`true` for all toggles) and updates state asynchronously when AsyncStorage values resolve. This avoids blocking the app on a loading screen for a near-instant read and matches the pattern used by the existing scan repository. Since defaults and stored values are both valid states, the brief moment before storage resolves is invisible to the user.
- **Single storage key with JSON object**: All three preferences are stored under a single AsyncStorage key `@book_scanner/settings` as a JSON object (e.g., `{"hapticFeedback": true, "scanSound": false, "duplicateWarning": true}`). This avoids key proliferation, keeps reads atomic, and uses a namespaced key prefix to prevent collisions with the scan history key used by `scanRepository.ts`.

## Tasks

1. **Create SettingsContext and useSettings hook** — Create `src/contexts/SettingsContext.tsx` containing the `SettingsContext` React context, `SettingsProvider` component, and `useSettings` hook. The provider manages three boolean state values: `hapticFeedback`, `scanSound`, `duplicateWarning`. On mount, it renders children immediately with all defaults set to `true`, then asynchronously reads from the AsyncStorage key `@book_scanner/settings` and updates state if stored values differ. The `useSettings` hook exposes current values and individual setter functions (`setHapticFeedback`, `setScanSound`, `setDuplicateWarning`). Each setter updates React state and writes the full settings object to `@book_scanner/settings` in AsyncStorage. If the stored JSON is missing, malformed, or any key is absent, the provider falls back to `true` for that key.

2. **Wire SettingsProvider into the app root** — In `App.tsx`, wrap the existing component tree (around `NavigationContainer` and `TabNavigator`) with `<SettingsProvider>` so the context is available to all screens. Verify that calling `useSettings()` from any screen returns the correct default values.

3. **Build the Settings screen UI** — Replace the placeholder content in `screens/SettingsScreen.tsx` with a settings screen containing a section header labeled "Scan Preferences" followed by three toggle rows. Each row is a `View` containing a text label on the left and a React Native `Switch` component on the right, wired to the corresponding `useSettings` setter. The three rows are: "Haptic Feedback" → `hapticFeedback`, "Scan Sound" → `scanSound`, "Duplicate ISBN Warning" → `duplicateWarning`. Each row includes a brief subtitle description beneath the label (e.g., "Vibrate on successful scan", "Play sound on successful scan", "Warn when scanning a previously scanned ISBN").

4. **Connect scanner feedback to settings** — Update `hooks/useScanFeedback.ts`: replace the hardcoded `hapticEnabled = true` and `soundEnabled = true` flags with values read from `useSettings()` so that `triggerFeedback` skips the haptic pulse when `hapticFeedback` is `false` and skips the scan sound when `scanSound` is `false` (toast always fires regardless of settings). Update `utils/duplicateWarning.ts`: remove the `isDuplicateWarningEnabled()` stub function entirely and delete the file since its only purpose was a placeholder for this integration. In `screens/ScannerScreen.tsx`, replace the import and call to `isDuplicateWarningEnabled()` with a direct read from `useSettings()` — when `duplicateWarning` is `false`, skip the duplicate check entirely and proceed to scan without warning.

## Exit Criteria

1. All three setting toggles (haptic feedback, scan sound, duplicate ISBN warning) render on the Settings screen with labels, subtitle descriptions, and interactive Switch components
2. Toggle states persist across app restarts via the `@book_scanner/settings` AsyncStorage key
3. All three toggles default to on when no stored preferences exist (first launch / fresh install)
4. Disabling haptic feedback stops haptic pulses on scan without affecting sound or toast
5. Disabling scan sound stops the confirmation sound on scan without affecting haptics or toast
6. Disabling duplicate ISBN warning skips the duplicate check and warning toast on the scanner screen
7. `useSettings()` returns correct current values from any screen in the app
8. The `utils/duplicateWarning.ts` stub file is removed and its import in `ScannerScreen.tsx` is replaced with direct settings context usage

## Dependencies

- **Milestone 1 (Foundation)** — navigation shell with three-tab layout including the Settings placeholder screen
- **Milestone 2 (Scanning & Feedback)** — scan feedback system: `hooks/useScanFeedback.ts` (haptics via expo-haptics, sound via expo-av, toast) and `utils/duplicateWarning.ts` (duplicate detection stub) must exist so this phase can wire settings into those code paths
- **Milestone 3 (Persistence & History)** — AsyncStorage-based `storage/scanRepository.ts` and Scanner-Storage integration in `screens/ScannerScreen.tsx` must be complete

## Artifacts

- `src/contexts/SettingsContext.tsx` — new file: SettingsContext, SettingsProvider, and useSettings hook
- `screens/SettingsScreen.tsx` — modified: placeholder replaced with functional toggle UI
- `App.tsx` — modified: component tree wrapped with SettingsProvider
- `hooks/useScanFeedback.ts` — modified: hardcoded `hapticEnabled`/`soundEnabled` replaced with `useSettings()` values
- `utils/duplicateWarning.ts` — deleted: stub removed, functionality replaced by direct settings context reads
- `screens/ScannerScreen.tsx` — modified: `isDuplicateWarningEnabled()` import/call replaced with `useSettings()` read for `duplicateWarning`