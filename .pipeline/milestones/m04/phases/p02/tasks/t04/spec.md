# Task: Apply theme tokens to the Settings screen

## Objective

Replace all hardcoded color values in the Settings screen — including section headers, toggle rows, toggle controls, and the screen background — with theme tokens from `useTheme()`.

## Deliverables

1. **Settings screen theming** — Modify the Settings screen component to:
   - Import and call `useTheme()` to get the current theme tokens
   - Replace every hardcoded color value with the corresponding theme token:
     - Screen background → `background`
     - Section/group backgrounds → `surface`
     - Section header text → `text` or `textSecondary`
     - Toggle row label text → `text`
     - Toggle row borders/separators → `border`
     - Toggle track/thumb colors → use `accent` for active state, appropriate neutral for inactive

2. **Toggle control theming** — Ensure the Switch/toggle components use themed colors:
   - Active/on track color → `accent` token
   - The overall toggle row appearance is consistent with the theme

## Key Constraints

- No hardcoded color literals may remain in the Settings screen file(s)
- All color values must come from `useTheme()` tokens
- Do not change any non-color-related behavior — toggle functionality and preference persistence via `SettingsContext` must remain unaffected
- The Settings screen was built in Phase 1 (m04/p01) — preserve its structure and `useSettings()` integration

## Dependencies

- **t01** — `ThemeContext`, `ThemeProvider`, and `useTheme` hook must exist
- Phase 1 (m04/p01) Settings screen with `SettingsContext` and toggle controls must be in place

## Verification Criteria

- Settings screen renders correctly in both light and dark mode
- No hardcoded color values remain in the Settings screen file(s)
- Section headers, toggle rows, toggle controls, and screen background all use theme tokens
- Toggle functionality and preference persistence continue to work correctly
- TypeScript compiles without errors