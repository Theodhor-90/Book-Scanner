## Phase Goal

Implement a theme system driven by the device's light/dark mode setting using the React Native Appearance API. Define color tokens for both themes, create a theme context/hook that provides the current token set and re-renders consumers on device theme changes, and apply these tokens to every screen and the tab bar — eliminating all hardcoded color values from the codebase.

## Deliverables

- Theme definition file with color tokens for both light and dark themes: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`
- `ThemeContext` and `useTheme` hook that provides the current token set based on device appearance
- Automatic re-rendering of consumers when the device switches between light and dark mode
- All screens updated to use theme tokens: scanner overlay elements, history list, settings controls
- Tab bar styled with theme tokens (active/inactive colors)
- Zero hardcoded color values remaining in any screen or component

## Technical Decisions & Constraints

- Use the React Native Appearance API (`useColorScheme`) to detect device light/dark mode
- Define exactly these color tokens: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`
- Theme context/hook pattern must trigger re-renders when device theme changes
- Replace every hardcoded color in the codebase with the corresponding theme token
- Tab bar must also consume theme tokens for its styling

## Dependencies

- Phase 1 (Settings Screen) must be complete — settings screen UI needs to be themed
- All prior milestone screens (Scanner, History) must exist so their colors can be converted to tokens