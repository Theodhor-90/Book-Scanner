Now I have all the context I need. Let me produce the revised specification addressing every feedback issue.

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
- **Single storage key with JSON object**: All three preferences are stored under a single AsyncStorage key `@book-scanner/settings` as a JSON object (e.g., `{"hapticFeedback": true, "scanSound": false, "duplicateWarning": true}`). This uses the `@book-scanner/` prefix with a hyphen, matching the existing `@book-scanner/scans` key convention established in `storage/scanRepository.ts`.
- **Ref-based settings access in triggerFeedback callback**: Inside `useScanFeedback.ts`, the settings values from `useSettings()` are stored in a ref that is updated on every render. The `triggerFeedback` callback reads from the ref instead of closing over the state values directly. This keeps the `useCallback` dependency array empty (`[]`), preserving a stable callback identity so downstream consumers (e.g., `useIsbnScanner`) are not forced to re-memoize or re-register frame processor callbacks on every toggle change.

## Tasks

1. **Create SettingsContext and useSettings hook** — Create `contexts/SettingsContext.tsx` (root-level `contexts/` directory, no `src/` prefix, matching the project's existing directory convention for `hooks/`, `screens/`, `utils/`, `storage/`). The file contains the `SettingsContext` React context, `SettingsProvider` component, and `useSettings` hook. The provider manages three boolean state values: `hapticFeedback`, `scanSound`, `duplicateWarning`. On mount, it renders children immediately with all defaults set to `true`, then asynchronously reads from the AsyncStorage key `@book-scanner/settings` and updates state if stored values differ. The `useSettings` hook exposes current values and individual setter functions (`setHapticFeedback`, `setScanSound`, `setDuplicateWarning`). Each setter updates React state and writes the full settings object to `@book-scanner/settings` in AsyncStorage. If the stored JSON is missing, malformed, or any key is absent, the provider falls back to `true` for that key.

2. **Wire SettingsProvider into the app root** — In `App.tsx`, wrap the existing component tree (around `NavigationContainer` and `TabNavigator`) with `<SettingsProvider>` so the context is available to all screens. Verify that calling `useSettings()` from any screen returns the correct default values.

3. **Build the Settings screen UI** — Replace the placeholder content in `screens/SettingsScreen.tsx` with a settings screen containing a section header labeled "Scan Preferences" followed by three toggle rows. Each row is a `View` containing a text label on the left and a React Native `Switch` component on the right, wired to the corresponding `useSettings` setter. The three rows are: "Haptic Feedback" → `hapticFeedback`, "Scan Sound" → `scanSound`, "Duplicate ISBN Warning" → `duplicateWarning`. Each row includes a brief subtitle description beneath the label (e.g., "Vibrate on successful scan", "Play sound on successful scan", "Warn when scanning a previously scanned ISBN").

4. **Connect scanner feedback to settings** — Modify `hooks/useScanFeedback.ts` as follows:
   - Remove the four hardcoded flags at the top of the file: `hapticEnabled`, `soundEnabled`, `toastEnabled`, and `duplicateWarningEnabled`.
   - Import and call `useSettings()` to obtain `hapticFeedback` and `scanSound` values.
   - Store `hapticFeedback` and `scanSound` in a `useRef` that is updated on every render (e.g., `settingsRef.current = { hapticFeedback, scanSound }`). Inside the `triggerFeedback` `useCallback`, read from `settingsRef.current` instead of closing over state values directly. This keeps the dependency array empty (`[]`) and preserves a stable callback identity.
   - In `triggerFeedback`: skip the haptic pulse when `settingsRef.current.hapticFeedback` is `false`; skip the scan sound when `settingsRef.current.scanSound` is `false`.
   - The toast call remains unconditional — there is no toast toggle in the settings (the master plan does not include one), so replace the `if (toastEnabled)` guard with an unconditional call to `Toast.show()`.
   - The `duplicateWarningEnabled` flag is also removed from this file. Duplicate warning logic is handled in `ScannerScreen.tsx`, not in `useScanFeedback`. Removing it here eliminates dead code.
   - Update `utils/duplicateWarning.ts`: delete the file entirely — its `isDuplicateWarningEnabled()` stub is no longer needed since the settings context replaces it.
   - Update `screens/ScannerScreen.tsx`: remove the import of `isDuplicateWarningEnabled` from `utils/duplicateWarning.ts` and replace it with a `useSettings()` call. When `duplicateWarning` is `false`, skip the duplicate check entirely and proceed to scan without warning.

## Exit Criteria

1. All three setting toggles (haptic feedback, scan sound, duplicate ISBN warning) render on the Settings screen with labels, subtitle descriptions, and interactive Switch components
2. Toggle states persist across app restarts via the `@book-scanner/settings` AsyncStorage key (hyphen prefix matching existing `@book-scanner/scans` convention)
3. All three toggles default to on when no stored preferences exist (first launch / fresh install)
4. Disabling haptic feedback stops haptic pulses on scan without affecting sound or toast
5. Disabling scan sound stops the confirmation sound on scan without affecting haptics or toast
6. Disabling duplicate ISBN warning skips the duplicate check and warning toast on the scanner screen
7. `useSettings()` returns correct current values from any screen in the app
8. The `utils/duplicateWarning.ts` stub file is removed and its import in `ScannerScreen.tsx` is replaced with direct settings context usage
9. The `triggerFeedback` callback in `useScanFeedback.ts` maintains a stable identity (empty dependency array) by reading settings from a ref rather than closing over state values
10. No dead code remains in `useScanFeedback.ts` — all four original hardcoded flags (`hapticEnabled`, `soundEnabled`, `toastEnabled`, `duplicateWarningEnabled`) are removed

## Dependencies

- **Milestone 1 (Foundation)** — navigation shell with three-tab layout including the Settings placeholder screen
- **Milestone 2 (Scanning & Feedback)** — scan feedback system: `hooks/useScanFeedback.ts` (haptics via expo-haptics, sound via expo-av, toast) and `utils/duplicateWarning.ts` (duplicate detection stub) must exist so this phase can wire settings into those code paths
- **Milestone 3 (Persistence & History)** — AsyncStorage-based `storage/scanRepository.ts` (using key `@book-scanner/scans`) and Scanner-Storage integration in `screens/ScannerScreen.tsx` must be complete

## Artifacts

- `contexts/SettingsContext.tsx` — new file: SettingsContext, SettingsProvider, and useSettings hook
- `screens/SettingsScreen.tsx` — modified: placeholder replaced with functional toggle UI
- `App.tsx` — modified: component tree wrapped with SettingsProvider
- `hooks/useScanFeedback.ts` — modified: all four hardcoded flags removed; `hapticFeedback` and `scanSound` read from `useSettings()` via a ref pattern; `toastEnabled` guard replaced with unconditional toast call; `duplicateWarningEnabled` dead code removed
- `utils/duplicateWarning.ts` — deleted: stub removed, functionality replaced by direct settings context reads
- `screens/ScannerScreen.tsx` — modified: `isDuplicateWarningEnabled()` import/call replaced with `useSettings()` read for `duplicateWarning`