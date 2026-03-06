# Phase 2: Theming — Specification

## Goal

Implement a theme system driven by the device's light/dark mode setting using the React Native Appearance API. Define color tokens (`background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`) for both light and dark themes, create a `ThemeContext` provider and `useTheme` hook that provides the current token set and re-renders consumers when the device theme changes, and apply these tokens to every screen (scanner overlay elements, history list, settings controls) and the tab bar — eliminating all hardcoded color values from the codebase.

## Design Decisions

1. **Appearance API via `useColorScheme`** — Use React Native's built-in `useColorScheme()` hook to detect the device's current light/dark mode setting. This is the standard Expo-compatible approach and requires no additional dependencies.

2. **React Context for theme distribution** — Create a `ThemeContext` and `useTheme` hook following the same context/hook pattern established by `SettingsContext` in Phase 1. The provider wraps the app at the root level and re-renders consumers automatically when the device appearance changes.

3. **Fixed token set** — Define exactly eight color tokens as specified by the milestone: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`. Both light and dark themes implement the same token interface, ensuring all consumers work identically regardless of active theme.

4. **Token-only styling** — Replace every hardcoded color value across all screens and components with the corresponding theme token accessed via `useTheme()`. No `StyleSheet` or inline style may reference a raw color literal after this phase.

5. **Tab bar theming via React Navigation's `screenOptions`** — Apply theme tokens to the bottom tab bar's `tabBarActiveTintColor`, `tabBarInactiveTintColor`, and `tabBarStyle.backgroundColor` through the navigator's `screenOptions`, consuming tokens from `useTheme()`.

## Tasks

1. **Define theme tokens and create ThemeContext** — Create a theme definition file that exports the `Theme` type interface (with the eight color tokens), the `lightTheme` and `darkTheme` constant objects, the `ThemeContext`, and the `useTheme` hook. Create a `ThemeProvider` component that reads `useColorScheme()`, selects the corresponding theme object, and provides it via context. Wrap the app root with `ThemeProvider`.

2. **Apply theme tokens to the Scanner screen** — Replace all hardcoded colors in the Scanner screen and its overlay elements (toast, session counter badge, permission-denied fallback UI) with theme tokens from `useTheme()`.

3. **Apply theme tokens to the History screen** — Replace all hardcoded colors in the History screen (list items, timestamps, empty-state message, swipe-to-delete action, Clear All confirmation dialog) with theme tokens from `useTheme()`.

4. **Apply theme tokens to the Settings screen** — Replace all hardcoded colors in the Settings screen (section headers, toggle rows, toggle controls, screen background) with theme tokens from `useTheme()`.

5. **Apply theme tokens to the tab bar and shared components** — Update the bottom tab navigator's `screenOptions` to use theme tokens for active tint, inactive tint, and bar background. Replace hardcoded colors in any remaining shared components or navigation configuration.

## Exit Criteria

1. A `ThemeContext` and `useTheme` hook exist and provide the current theme's color tokens to all consumers
2. Both light and dark theme objects define all eight tokens: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`
3. App correctly switches between light and dark themes when the device setting changes, with automatic re-rendering of all themed components
4. All screens (Scanner, History, Settings) use theme tokens — no hardcoded color values remain in any screen or component
5. Tab bar background and tint colors are driven by theme tokens with distinct active/inactive states

## Dependencies

- **Phase 1 (Settings Screen)** — must be complete, providing the functional Settings screen with `SettingsContext`/`useSettings` and grouped toggle controls, so the Settings UI can be themed
- **Milestone 3 (Persistence & History)** — History screen and Scanner-Storage integration must exist so their colors can be converted to tokens
- **Milestone 2 (Scanning & Feedback)** — Scanner overlay elements (toast, badge, feedback indicators) must exist so their colors can be converted to tokens
- **Milestone 1 (Foundation)** — Navigation shell with three-tab layout must be in place so the tab bar can be themed

## Artifacts

- Theme definition file (theme types, light/dark token objects, `ThemeContext`, `ThemeProvider`, `useTheme` hook)
- Modified Scanner screen — all colors replaced with theme tokens
- Modified History screen — all colors replaced with theme tokens
- Modified Settings screen — all colors replaced with theme tokens
- Modified tab navigator configuration — bar and tint colors driven by theme tokens
- Modified app root — wrapped with `ThemeProvider`