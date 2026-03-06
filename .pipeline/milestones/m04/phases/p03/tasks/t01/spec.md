# Task 1: Tab Bar Icons

## Objective

Update the tab navigator to render Ionicons for each screen with distinct active/inactive icon states, using the `@expo/vector-icons` package that is already bundled with the Expo SDK.

## Deliverables

- Updated `navigation/TabNavigator.tsx` with `tabBarIcon` configured for all three tabs using Ionicons

## Implementation Details

- Import `Ionicons` from `@expo/vector-icons` — do NOT add it to `package.json` (it ships with the Expo SDK)
- Configure `tabBarIcon` for each tab in the tab navigator:
  - **Scanner**: `scan-outline` (inactive) / `scan` (active)
  - **History**: `time-outline` (inactive) / `time` (active)
  - **Settings**: `settings-outline` (inactive) / `settings` (active)
- Outline icons display when the tab is inactive; filled icons display when the tab is active
- Icon tint colors must use the existing theme-aware `tabBarActiveTintColor` and `tabBarInactiveTintColor` already defined in the tab navigator (from Phase 2 theming)

## Files to Modify

- `navigation/TabNavigator.tsx`

## Dependencies

- None within this phase (this is the first task)
- Requires Phase 2 (Theming) to be complete — theme-aware tab bar colors must already be in place

## Verification Criteria

1. Tab bar displays Ionicons for all three tabs
2. Scanner tab shows `scan-outline` when inactive and `scan` when active
3. History tab shows `time-outline` when inactive and `time` when active
4. Settings tab shows `settings-outline` when inactive and `settings` when active
5. Icon colors follow the theme-aware active/inactive tint colors
6. No new packages added to `package.json` — `@expo/vector-icons` is used from the Expo SDK bundle