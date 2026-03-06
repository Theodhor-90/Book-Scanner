# Task: Wire SettingsProvider into the app root

## Objective

Wrap the existing component tree in `App.tsx` with `<SettingsProvider>` so the settings context is available to all screens (Scanner, History, Settings) via the `useSettings()` hook.

## Deliverables

- **Modified file**: `App.tsx`

## Implementation Details

- Import `SettingsProvider` from `contexts/SettingsContext`
- Wrap the existing component tree (around `NavigationContainer` and `TabNavigator`) with `<SettingsProvider>`
- The `SettingsProvider` must be placed inside any existing providers that it does not depend on and outside of `NavigationContainer` so all screens can consume it
- No other changes to `App.tsx` — preserve the existing structure

## Dependencies

- **t01** (Create SettingsContext and useSettings hook) — `SettingsProvider` must exist before it can be imported and used

## Verification Criteria

1. `App.tsx` imports and renders `<SettingsProvider>` wrapping the navigation tree
2. Calling `useSettings()` from any of the three screens (Scanner, History, Settings) returns the correct default values (`true` for all three toggles)
3. App launches without errors after the change
4. Existing functionality (camera, scanning, history) is unaffected
5. TypeScript compiles without errors