# Task: Create SettingsContext and useSettings hook

## Objective

Create `contexts/SettingsContext.tsx` — a new file at the root-level `contexts/` directory (no `src/` prefix, matching existing project conventions for `hooks/`, `screens/`, `utils/`, `storage/`). This file provides the `SettingsContext` React context, `SettingsProvider` component, and `useSettings` hook that manage three boolean user preferences persisted to AsyncStorage.

## Deliverables

- **New file**: `contexts/SettingsContext.tsx`

## Implementation Details

### State Shape
Three boolean values, all defaulting to `true`:
- `hapticFeedback` — whether haptic pulses fire on scan
- `scanSound` — whether the confirmation sound plays on scan
- `duplicateWarning` — whether the duplicate ISBN check/warning is active

### Storage
- All three preferences stored under a single AsyncStorage key: `@book-scanner/settings`
- Value is a JSON object, e.g. `{"hapticFeedback": true, "scanSound": false, "duplicateWarning": true}`
- The `@book-scanner/` prefix with hyphen matches the existing `@book-scanner/scans` key convention from `storage/scanRepository.ts`

### SettingsProvider Behavior
- Renders children immediately with all defaults set to `true` (no loading screen)
- On mount, asynchronously reads from `@book-scanner/settings` in AsyncStorage
- If stored values exist and differ from defaults, updates state
- If stored JSON is missing, malformed, or any individual key is absent, falls back to `true` for that key

### useSettings Hook
- Exposes current values: `hapticFeedback`, `scanSound`, `duplicateWarning`
- Exposes individual setter functions: `setHapticFeedback`, `setScanSound`, `setDuplicateWarning`
- Each setter updates React state immediately and writes the full settings object to AsyncStorage (write-on-toggle, no explicit save action)

### Exports
- `SettingsContext` (the context object)
- `SettingsProvider` (the provider component)
- `useSettings` (the consumer hook)

## Dependencies

- No prior tasks in this phase (this is the first task)
- Depends on AsyncStorage being available (already installed from Milestone 3)
- Follows the key naming convention from `storage/scanRepository.ts` (`@book-scanner/scans`)

## Verification Criteria

1. `contexts/SettingsContext.tsx` exists and exports `SettingsContext`, `SettingsProvider`, and `useSettings`
2. Wrapping a component tree with `<SettingsProvider>` and calling `useSettings()` returns all three booleans defaulting to `true`
3. Calling a setter (e.g., `setHapticFeedback(false)`) updates the React state and persists to AsyncStorage under key `@book-scanner/settings`
4. On remount, previously persisted values are loaded from AsyncStorage and reflected in state
5. Missing or malformed storage data gracefully falls back to `true` for each key
6. Children render immediately with defaults — no loading/blocking state
7. TypeScript compiles without errors