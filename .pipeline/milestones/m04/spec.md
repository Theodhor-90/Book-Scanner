## Milestone 4: Settings & Theming

### Goal

Implement the settings screen with user preference toggles and add system-aware light/dark theming throughout the app. After this milestone, the app is feature-complete for v1 with a polished, theme-consistent UI.

### Technical Context

- **Settings storage:** AsyncStorage for preference persistence
- **Theming:** System light/dark mode via React Native Appearance API
- **Settings controls:** Three toggles — haptic feedback (on/off), scan sound (on/off), duplicate ISBN warning (on/off)
- **Settings screen:** Replaces the placeholder created in Milestone 1
- **Theme scope:** All screens (scanner overlay elements, history list, settings controls, tab bar) must use theme tokens

### Phases

1. **Settings Screen** — Replace the Settings placeholder with grouped toggle controls: haptic feedback (on/off), scan sound (on/off), duplicate ISBN warning (on/off). Persist all preferences to AsyncStorage. Provide a context/hook so other screens can read current settings.
2. **Theming** — Implement a theme system that follows the device's light/dark mode setting (Appearance API), define color tokens for both themes (background, surface, text, accent, etc.), apply theme tokens to all screens — scanner overlay elements, history list, settings controls, and tab bar.
3. **UI Polish** — Style the tab bar icons and labels, add a minimal app icon and splash screen, ensure consistent spacing/typography across all three screens, handle edge cases (very long ISBN lists, rapid scanning, app backgrounding during scan).

### Exit Criteria

1. All three setting toggles work and persist across app restarts
2. Disabling haptic/sound/duplicate-warning is immediately reflected in scanner behavior
3. App correctly switches between light and dark themes when the device setting changes
4. All screens use theme tokens — no hardcoded colors
5. Tab bar has appropriate icons and active/inactive states
6. Splash screen displays on app launch
7. App handles backgrounding and foregrounding without camera errors