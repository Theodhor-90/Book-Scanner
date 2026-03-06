# Task: Define theme tokens and create ThemeContext

## Objective

Create the foundational theme system: a theme definition file with type interface, light and dark theme constant objects, a React context, a hook, and a provider component. Wire the provider into the app root.

## Deliverables

1. **Theme definition file** — Create a new file (e.g., `src/contexts/ThemeContext.tsx` or similar, following existing project conventions) that exports:
   - A `Theme` type interface defining exactly eight color token properties: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`
   - A `lightTheme` constant object implementing the `Theme` interface with appropriate light-mode color values
   - A `darkTheme` constant object implementing the `Theme` interface with appropriate dark-mode color values
   - A `ThemeContext` created via `React.createContext`
   - A `useTheme` hook that consumes `ThemeContext` and returns the current `Theme` object
   - A `ThemeProvider` component that:
     - Reads the device color scheme via React Native's `useColorScheme()` hook
     - Selects `lightTheme` or `darkTheme` based on the result (default to light if null)
     - Provides the selected theme via `ThemeContext.Provider`

2. **App root integration** — Wrap the app's root component (in `App.tsx` or `_layout.tsx`, whichever is the entry point) with `ThemeProvider`, placed outside the navigation container so all screens and the tab bar can consume theme tokens.

## Key Constraints

- Follow the same context/hook pattern established by `SettingsContext` in Phase 1 (m04/p01)
- Use React Native's built-in `useColorScheme()` — no additional dependencies required
- The `ThemeProvider` must trigger re-renders in all consumers when the device appearance changes
- The eight tokens must use the exact names specified: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`

## Dependencies

- None within this phase (this is the first task)
- Phase 1 (Settings Screen) must be complete — `SettingsContext` pattern serves as reference

## Verification Criteria

- `Theme` type exists with all eight token properties
- `lightTheme` and `darkTheme` objects both satisfy the `Theme` interface
- `useTheme()` returns the current theme object when called from any component within the provider
- `ThemeProvider` is rendered at the app root, wrapping the navigation container
- Changing the device appearance setting causes `useTheme()` consumers to re-render with the new theme
- TypeScript compiles without errors