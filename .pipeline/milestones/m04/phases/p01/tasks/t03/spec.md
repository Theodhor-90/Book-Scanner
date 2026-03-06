# Task: Build the Settings screen UI

## Objective

Replace the placeholder content in `screens/SettingsScreen.tsx` with a functional settings screen containing grouped toggle controls for all three user preferences, wired to the `useSettings` hook.

## Deliverables

- **Modified file**: `screens/SettingsScreen.tsx`

## Implementation Details

### Screen Layout
- A section header labeled **"Scan Preferences"**
- Three toggle rows beneath the header, each consisting of:
  - A `View` container for the row
  - Left side: text label + brief subtitle description beneath it
  - Right side: React Native `Switch` component wired to the corresponding `useSettings` setter

### Toggle Rows (in order)

| Label | Subtitle | Settings Key | Setter |
|---|---|---|---|
| Haptic Feedback | Vibrate on successful scan | `hapticFeedback` | `setHapticFeedback` |
| Scan Sound | Play sound on successful scan | `scanSound` | `setScanSound` |
| Duplicate ISBN Warning | Warn when scanning a previously scanned ISBN | `duplicateWarning` | `setDuplicateWarning` |

### Wiring
- Import and call `useSettings()` to get current values and setter functions
- Each `Switch` component's `value` prop is bound to the corresponding boolean
- Each `Switch` component's `onValueChange` prop calls the corresponding setter
- Toggle changes are persisted immediately (handled by the context/hook from t01)

## Dependencies

- **t01** (Create SettingsContext and useSettings hook) — the `useSettings` hook must exist
- **t02** (Wire SettingsProvider into the app root) — the provider must be in the component tree so `useSettings()` works on this screen

## Verification Criteria

1. Settings screen displays the "Scan Preferences" section header
2. All three toggle rows render with correct labels, subtitles, and Switch components
3. Toggling each switch updates the corresponding setting value (observable via `useSettings()` from other screens)
4. Toggle states persist across app restarts (verified by toggling, killing the app, and reopening)
5. All toggles default to on when no stored preferences exist
6. The previous placeholder content is fully replaced
7. TypeScript compiles without errors