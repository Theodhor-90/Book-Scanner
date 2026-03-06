# Task: Apply theme tokens to the Scanner screen

## Objective

Replace all hardcoded color values in the Scanner screen and its overlay elements with theme tokens accessed via the `useTheme()` hook.

## Deliverables

1. **Scanner screen theming** — Modify the Scanner screen component to:
   - Import and call `useTheme()` to get the current theme tokens
   - Replace every hardcoded color value (hex codes, named colors, rgba values) in `StyleSheet` definitions and inline styles with the corresponding theme token
   - This includes the scanner overlay/viewfinder frame, any text displayed on the scanner view, and the screen background

2. **Overlay element theming** — Apply theme tokens to all overlay elements rendered on the Scanner screen:
   - **Toast notification** — background color, text color, border
   - **Session counter badge** — use `badgeBackground` token for the badge background, `text` or appropriate token for badge text
   - **Permission-denied fallback UI** — background, text, and any button/link colors

## Key Constraints

- No hardcoded color literals (hex, rgb, rgba, named colors) may remain in the Scanner screen or its sub-components after this task
- All color values must come from `useTheme()` tokens
- Do not change any non-color-related behavior or layout — this is a theming-only change
- Scanner functionality (barcode detection, feedback triggers, batch mode) must remain unaffected

## Dependencies

- **t01** — `ThemeContext`, `ThemeProvider`, and `useTheme` hook must exist and be wired into the app root

## Verification Criteria

- Scanner screen renders correctly in both light and dark mode
- No hardcoded color values remain in the Scanner screen file(s)
- Toast, session counter badge, and permission-denied UI all use theme tokens
- All existing scanner functionality continues to work (scanning, feedback, batch mode)
- TypeScript compiles without errors