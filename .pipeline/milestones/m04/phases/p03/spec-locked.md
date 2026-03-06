Now I have all the context I need. Let me produce the revised specification.

# Phase 3: UI Polish

## Goal

Apply final UI polish across the entire app by adding Ionicons to the tab bar with distinct active/inactive states, creating a solid-color app icon and splash screen configured via app.json, adopting a consistent 8px spacing grid and fixed type scale across all three screens, and handling edge cases around very long ISBN lists, rapid scanning, and app backgrounding during scan.

## Design Decisions

- **Tab bar icons via @expo/vector-icons**: The `@expo/vector-icons` package is bundled with the Expo SDK and already available without installation. Import directly from `@expo/vector-icons` — do not add it to `package.json`. Ionicons are used with outline variants for inactive tabs and filled variants for active tabs, matching the icon pairs specified in the milestone spec.
- **App icon and splash screen**: Both are pre-made static PNG files committed directly to the `assets/` directory. The app icon is a 1024x1024 PNG with the letter "B" centered on an accent-colored background. The splash screen is a matching solid-color PNG. These files are created outside the pipeline (e.g., in a graphics editor or via a simple script) and committed as static assets. No runtime image generation is involved.
- **Spacing grid**: All spacing values (padding, margin, gap) will be normalized to multiples of 8px (8, 16, 24, 32). See Task 3 for the explicit mapping of every deviating value.
- **Type scale**: Four fixed sizes — 14px (captions/timestamps), 16px (body text), 20px (section headers), 24px (screen titles). See Task 3 for the explicit mapping of every deviating value.
- **FlatList windowing**: The History screen FlatList will be tuned with `getItemLayout`, `maxToRenderPerBatch`, `windowSize`, and `removeClippedSubviews` to ensure smooth scrolling with very long lists. A fixed item height of 64px will be used (16px padding top + 16px ISBN line + 4px marginTop + 14px timestamp line + 16px padding bottom ≈ 64px, adjusted to the nearest round value that prevents clipping). This constrains history items to a fixed-height layout.
- **Camera backgrounding**: The Scanner screen will listen for `AppState` changes and set the camera to `isActive={false}` when the app enters the background, reactivating it on foreground return. This extends the existing `useIsFocused()` behavior to prevent camera errors during app suspension.
- **Rapid scanning throttle**: The existing scan cooldown/deduplication logic from Milestone 2 provides the primary defense against rapid scanning. This phase will verify that frame processor performance remains stable under rapid barcode presentation and add any necessary guards if profiling reveals issues.
- **`userInterfaceStyle` change**: The current `app.json` has `userInterfaceStyle` set to `"light"`. This phase will change it to `"automatic"` so the system status bar and UI chrome follow the device's light/dark mode setting, which is consistent with the theme system implemented in Phase 2. This is an intentional change — since the app already supports both light and dark themes via the Appearance API, the system chrome should match.

## Tasks

### Task 1: Tab Bar Icons

Update the tab navigator to render Ionicons for each screen by importing `Ionicons` from `@expo/vector-icons` (already available in the Expo SDK — no installation needed). Configure `tabBarIcon` for all three tabs: `scan-outline`/`scan` for Scanner, `time-outline`/`time` for History, `settings-outline`/`settings` for Settings. Outline icons display when the tab is inactive; filled icons display when the tab is active. Icon tint colors use the existing theme-aware `tabBarActiveTintColor` and `tabBarInactiveTintColor`.

**Deliverables**: Updated `navigation/TabNavigator.tsx` with `tabBarIcon` configured for all three tabs using Ionicons.

### Task 2: App Icon and Splash Screen

Commit pre-made static PNG files to the `assets/` directory: a 1024x1024 app icon with the letter "B" centered on an accent-colored background, and a matching solid-color splash screen image. Replace the existing `assets/icon.png` and `assets/splash-icon.png` with the new assets. Update the Android adaptive icon assets (`assets/android-icon-foreground.png`, `assets/android-icon-background.png`, `assets/android-icon-monochrome.png`) to match the new design. Update `app.json` to set the splash `backgroundColor` to the accent color. Change `userInterfaceStyle` from `"light"` to `"automatic"` so the system status bar and UI chrome follow the device's light/dark mode setting, aligning with the theme system from Phase 2. Note: this change affects the entire app's system UI chrome (status bar style, navigation bar), not just the splash screen — this is intentional since the app already supports both light and dark themes.

**Deliverables**: New `assets/icon.png`, new `assets/splash-icon.png`, updated Android adaptive icon assets, updated `app.json` with correct icon/splash configuration and `userInterfaceStyle` set to `"automatic"`.

### Task 3: Spacing and Typography Normalization

Audit all screens and components for spacing and font size values that deviate from the 8px grid or type scale. Apply the following specific corrections:

**SettingsScreen.tsx — spacing deviations:**
| Style property | Current value | Target value |
|---|---|---|
| `sectionHeader.marginBottom` | 12 | 16 |
| `row.paddingVertical` | 14 | 16 |
| `rowTextContainer.marginRight` | 12 | 16 |
| `rowSubtitle.marginTop` | 2 | 8 |

**SettingsScreen.tsx — font size deviations:**
| Style property | Current value | Target value |
|---|---|---|
| `sectionHeader.fontSize` | 13 | 14 |

**ScanCounterBadge.tsx — font size deviations:**
| Style property | Current value | Target value |
|---|---|---|
| `text.fontSize` | 18 | 20 |

**PermissionDeniedFallback.tsx — spacing deviations:**
| Style property | Current value | Target value |
|---|---|---|
| `button.marginTop` | 20 | 24 |
| `button.paddingVertical` | 12 | 16 |

**HistoryScreen.tsx — spacing deviations:**
| Style property | Current value | Target value |
|---|---|---|
| `timestamp.marginTop` | 4 | 8 |

All other spacing and font size values across screens and components already conform to the 8px grid and type scale (verified: `CameraViewfinder.tsx`, `SwipeableRow.tsx`, `TabNavigator.tsx` have no deviating values).

**Deliverables**: Updated `screens/SettingsScreen.tsx`, `components/ScanCounterBadge.tsx`, `components/PermissionDeniedFallback.tsx`, and `screens/HistoryScreen.tsx` with corrected spacing and font size values as specified above.

### Task 4: Edge Case Handling

**FlatList windowing for long lists**: Tune the History screen FlatList by adding `getItemLayout`, `maxToRenderPerBatch`, `windowSize`, and `removeClippedSubviews` props. Use a fixed item height of 64px for `getItemLayout`. This means the history item layout must be constrained to exactly 64px tall: 16px top padding, 16px ISBN text line, 8px marginTop (as corrected in Task 3), 14px timestamp text line, and remaining bottom padding to reach 64px. If the item contents risk clipping at 64px, adjust the fixed height constant accordingly during implementation, but the height must be explicitly fixed — no dynamic measurement. Set `maxToRenderPerBatch` to 15, `windowSize` to 10, and `removeClippedSubviews` to `true`.

**Camera backgrounding**: Add an `AppState` listener to the Scanner screen (or extract into a hook) that tracks whether the app is in the foreground. Combine this with the existing `useIsFocused()` value so the camera is only active when both conditions are true: `isActive={isFocused && isAppInForeground}`. This prevents camera errors when the app is backgrounded while on the Scanner tab.

**Rapid scanning**: Verify that frame processor performance remains stable under rapid barcode presentation. The existing cooldown/deduplication from Milestone 2 should prevent duplicate processing. Add throttling guards only if testing reveals performance degradation.

**Deliverables**: Updated `screens/HistoryScreen.tsx` with FlatList performance props and fixed item height. Updated `screens/ScannerScreen.tsx` (or a new `useAppState` hook) with AppState-driven camera deactivation. Verified rapid scanning behavior with any necessary throttle adjustments.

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
- `assets/icon.png` — new solid-color app icon (pre-made static PNG)
- `assets/splash-icon.png` — new solid-color splash screen image (pre-made static PNG)
- `assets/android-icon-foreground.png` — updated Android adaptive icon foreground
- `assets/android-icon-background.png` — updated Android adaptive icon background
- `assets/android-icon-monochrome.png` — updated Android adaptive icon monochrome
- `app.json` — updated icon, splash, userInterfaceStyle configuration
- `screens/ScannerScreen.tsx` — updated with AppState-driven camera deactivation
- `screens/HistoryScreen.tsx` — updated with FlatList windowing props, fixed item height, and normalized spacing
- `screens/SettingsScreen.tsx` — normalized spacing and typography
- `components/ScanCounterBadge.tsx` — normalized font size
- `components/PermissionDeniedFallback.tsx` — normalized spacing