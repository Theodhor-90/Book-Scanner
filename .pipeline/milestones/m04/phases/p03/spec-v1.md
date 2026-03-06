# Phase 3: UI Polish

## Goal

Apply final UI polish across the entire app by adding Ionicons to the tab bar with distinct active/inactive states, creating a solid-color app icon and splash screen configured via app.json, adopting a consistent 8px spacing grid and fixed type scale across all three screens, and handling edge cases around very long ISBN lists, rapid scanning, and app backgrounding during scan.

## Design Decisions

- **Tab bar icons via @expo/vector-icons**: The package is available transitively through the Expo SDK but will be added as an explicit dependency for clarity. Ionicons are used with outline variants for inactive tabs and filled variants for active tabs, matching the icon pairs specified in the milestone spec.
- **App icon and splash screen**: Both are solid-color assets — a letter "B" centered on an accent-colored background for the icon, and a matching solid-color splash screen. These are static PNG files configured through app.json's `icon` and `splash` fields. No runtime generation is needed.
- **Spacing grid**: All spacing values (padding, margin, gap) will be normalized to multiples of 8px (8, 16, 24, 32). Existing values that deviate (e.g., 12px, 20px) will be adjusted to the nearest grid value.
- **Type scale**: Four fixed sizes — 14px (captions/timestamps), 16px (body text), 20px (section headers), 24px (screen titles). Existing font sizes that deviate (e.g., 13px, 18px) will be adjusted to the nearest scale value.
- **FlatList windowing**: The History screen FlatList will be tuned with `getItemLayout`, `maxToRenderPerBatch`, `windowSize`, and `removeClippedSubviews` to ensure smooth scrolling with very long lists.
- **Camera backgrounding**: The existing `AppState` listener in `useCameraPermissionFlow.ts` handles permission re-checks on foreground. The Scanner screen already uses `useIsFocused()` to deactivate the camera when the tab loses focus. This phase will extend AppState handling to explicitly deactivate the camera when the app enters the background and reactivate it on foreground, preventing camera errors.
- **Rapid scanning throttle**: The existing scan cooldown/deduplication logic from Milestone 2 provides the primary defense against rapid scanning. This phase will verify that frame processor performance remains stable under rapid barcode presentation and add any necessary guards if profiling reveals issues.

## Tasks

### Task 1: Tab Bar Icons

Install `@expo/vector-icons` as an explicit dependency. Update the tab navigator to render Ionicons for each screen: `scan-outline`/`scan` for Scanner, `time-outline`/`time` for History, `settings-outline`/`settings` for Settings. Outline icons display when the tab is inactive; filled icons display when the tab is active. Icon tint colors use the existing theme-aware `tabBarActiveTintColor` and `tabBarInactiveTintColor`.

**Deliverables**: Updated `navigation/TabNavigator.tsx` with `tabBarIcon` configured for all three tabs. Updated `package.json` with `@expo/vector-icons` as an explicit dependency.

### Task 2: App Icon and Splash Screen

Create a solid-color app icon PNG (1024x1024) with the letter "B" centered on an accent-colored background. Create a matching solid-color splash screen PNG. Replace the existing `assets/icon.png` and `assets/splash-icon.png` with the new assets. Update `app.json` to set the splash `backgroundColor` to the accent color and set `userInterfaceStyle` to `automatic` so the splash screen respects system theme.

**Deliverables**: New `assets/icon.png`, new `assets/splash-icon.png`, updated `app.json` with correct icon/splash configuration and `userInterfaceStyle` set to `automatic`.

### Task 3: Spacing and Typography Normalization

Audit all three screens (ScannerScreen, HistoryScreen, SettingsScreen), all components (CameraViewfinder, PermissionDeniedFallback, ScanCounterBadge, SwipeableRow), and the tab navigator for spacing and font size values. Normalize all spacing to the 8px grid (8, 16, 24, 32) and all font sizes to the type scale (14, 16, 20, 24). Adjust any values that fall outside these grids to the nearest valid value.

**Deliverables**: All StyleSheet definitions across screens and components updated to use only 8px-grid spacing values and the defined type scale.

### Task 4: Edge Case Handling

Tune the History screen FlatList for large lists by adding `getItemLayout` (requires fixed item height), `maxToRenderPerBatch`, `windowSize`, and `removeClippedSubviews` props. Extend the Scanner screen to listen for `AppState` changes and deactivate the camera (`isActive={false}`) when the app enters the background, reactivating it on foreground return. Verify that rapid scanning does not degrade frame processor performance and add throttling guards if needed.

**Deliverables**: Updated `screens/HistoryScreen.tsx` with FlatList performance props. Updated `screens/ScannerScreen.tsx` (or relevant hook) with AppState-driven camera deactivation. Verified rapid scanning behavior with any necessary throttle adjustments.

## Exit Criteria

1. Tab bar displays Ionicons with `scan-outline`/`scan`, `time-outline`/`time`, `settings-outline`/`settings` pairs that switch between outline (inactive) and filled (active) states
2. App icon is a solid-color image with the letter "B" on an accent-colored background, configured in app.json
3. Splash screen is a matching solid-color image configured in app.json and displays on app launch
4. All spacing values across screens and components conform to the 8px grid (8, 16, 24, 32)
5. All font sizes across screens and components use the type scale (14, 16, 20, 24)
6. Very long ISBN lists scroll smoothly on the History screen via FlatList windowing optimizations
7. App backgrounding and foregrounding does not cause camera errors on the Scanner screen
8. Rapid scanning does not degrade performance

## Dependencies

- **Phase 1 (Settings Screen)** — must be complete; the settings UI must exist for spacing and typography updates
- **Phase 2 (Theming)** — must be complete; all screens must already use theme tokens so polish changes build on themed styles rather than introducing new color values

## Artifacts

- `navigation/TabNavigator.tsx` — updated with Ionicons for all three tabs
- `package.json` — updated with `@expo/vector-icons` explicit dependency
- `assets/icon.png` — new solid-color app icon
- `assets/splash-icon.png` — new solid-color splash screen image
- `app.json` — updated icon, splash, and userInterfaceStyle configuration
- `screens/ScannerScreen.tsx` — updated with AppState-driven camera deactivation
- `screens/HistoryScreen.tsx` — updated with FlatList windowing props and normalized spacing/typography
- `screens/SettingsScreen.tsx` — normalized spacing and typography
- `components/CameraViewfinder.tsx` — normalized spacing and typography
- `components/PermissionDeniedFallback.tsx` — normalized spacing and typography
- `components/ScanCounterBadge.tsx` — normalized spacing and typography
- `components/SwipeableRow.tsx` — normalized spacing and typography