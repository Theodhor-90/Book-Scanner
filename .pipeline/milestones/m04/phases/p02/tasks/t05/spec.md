# Task: Apply theme tokens to the tab bar and shared components

## Objective

Update the bottom tab navigator's `screenOptions` to use theme tokens for active tint, inactive tint, and bar background color. Replace hardcoded colors in any remaining shared components or navigation configuration files.

## Deliverables

1. **Tab bar theming** — Modify the tab navigator configuration (in the layout/navigation file) to:
   - Import and call `useTheme()` to get the current theme tokens
   - Set `tabBarActiveTintColor` → `accent` token
   - Set `tabBarInactiveTintColor` → `textSecondary` token
   - Set `tabBarStyle.backgroundColor` → `surface` or `background` token (whichever provides appropriate contrast)
   - Optionally set `tabBarStyle.borderTopColor` → `border` token

2. **Shared components audit** — Search the entire codebase for any remaining hardcoded color values in:
   - Navigation configuration files
   - Shared/common components used across multiple screens
   - Any other files not covered by t02–t04
   - Replace all found hardcoded colors with the corresponding theme tokens

3. **Navigation header theming** (if applicable) — If any screen headers or navigation bars exist, apply theme tokens to their background, text, and border colors as well.

## Key Constraints

- After this task, zero hardcoded color values should remain anywhere in the codebase (this is the final sweep)
- Tab bar must show distinct active/inactive states via the theme tokens
- The tab bar must visually update when the device theme changes (light ↔ dark)
- Do not change navigation structure or screen routing — theming only

## Dependencies

- **t01** — `ThemeContext`, `ThemeProvider`, and `useTheme` hook must exist
- **t02, t03, t04** — Individual screen theming should be complete so this task can focus on shared/navigation elements and perform a final audit

## Verification Criteria

- Tab bar background and tint colors are driven by theme tokens
- Tab bar has distinct active (filled/accent) and inactive (outline/secondary) visual states
- Tab bar appearance updates automatically when device theme changes
- A full codebase search for hardcoded color values (hex codes like `#`, `rgb(`, `rgba(`, named colors in style objects) returns zero results in screen/component files
- Navigation between all three tabs continues to work correctly
- TypeScript compiles without errors
- App renders correctly end-to-end in both light and dark mode