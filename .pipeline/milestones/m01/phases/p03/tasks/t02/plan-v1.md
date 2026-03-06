I now have complete understanding of the codebase and dependencies. Here is the implementation plan:

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `screens/ScannerScreen.tsx` | Create | Wraps the existing `CameraViewfinder` and `PermissionDeniedFallback` components with camera permission logic. Extracted from `App.tsx` into its own screen component for use inside the tab navigator. |
| `screens/HistoryScreen.tsx` | Create | Placeholder screen with a title and message indicating future functionality. |
| `screens/SettingsScreen.tsx` | Create | Placeholder screen with a title and message indicating future functionality. |
| `navigation/TabNavigator.tsx` | Create | Defines the bottom-tab navigator with three tabs (Scanner, History, Settings) using `createBottomTabNavigator`. |
| `App.tsx` | Modify | Replace the inline camera/permission rendering with the `TabNavigator` wrapped in `NavigationContainer`. |

## 2. Dependencies

- **Installed packages (from t01):** `@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context` — all already in `package.json`.
- **Existing Phase 2 artifacts:** `components/CameraViewfinder.tsx`, `components/PermissionDeniedFallback.tsx`, `hooks/useCameraPermissionFlow.ts` — used as-is, no modifications needed.
- No new packages to install.

## 3. Implementation Details

### `screens/ScannerScreen.tsx`
- **Purpose:** Renders the camera viewfinder within the tab navigation context. Contains the same camera permission flow logic currently in `App.tsx`.
- **Exports:** `export default function ScannerScreen()`
- **Key logic:**
  - Calls `useCameraPermissionFlow()` to get `permissionStatus`.
  - When `'granted'` → renders `<CameraViewfinder />`.
  - When `'denied'` or `'restricted'` → renders `<PermissionDeniedFallback />`.
  - When `'not-determined'` → renders an empty `<View />` (same as current `App.tsx` behavior while the permission alert is pending).
  - Uses `flex: 1` container to fill the tab content area.

### `screens/HistoryScreen.tsx`
- **Purpose:** Placeholder screen for the History tab.
- **Exports:** `export default function HistoryScreen()`
- **Key logic:**
  - Renders a centered `View` with a `Text` title "History" and a subtitle "Scan history will appear here".
  - Uses `StyleSheet` for styling consistent with existing components (centered container, similar font sizes).

### `screens/SettingsScreen.tsx`
- **Purpose:** Placeholder screen for the Settings tab.
- **Exports:** `export default function SettingsScreen()`
- **Key logic:**
  - Renders a centered `View` with a `Text` title "Settings" and a subtitle "Settings will appear here".
  - Uses `StyleSheet` for styling consistent with existing components.

### `navigation/TabNavigator.tsx`
- **Purpose:** Defines the bottom tab navigator with three screens.
- **Exports:** `export default function TabNavigator()`
- **Key logic:**
  - Calls `createBottomTabNavigator()` to create `Tab`.
  - Returns a `<Tab.Navigator>` with three `<Tab.Screen>` entries in this order:
    1. `"Scanner"` → `ScannerScreen`
    2. `"History"` → `HistoryScreen`
    3. `"Settings"` → `SettingsScreen`
  - No custom tab bar icons or styling (that is Milestone 4 scope).

### `App.tsx` (modified)
- **Purpose:** Serves as the root component. Now renders the tab navigator inside a `NavigationContainer`.
- **Key logic:**
  - Imports `NavigationContainer` from `@react-navigation/native`.
  - Imports `TabNavigator` from `./navigation/TabNavigator`.
  - Renders `<NavigationContainer><TabNavigator /></NavigationContainer>`.
  - Retains the `<StatusBar style="auto" />` from `expo-status-bar`.
  - Removes the direct imports of `useCameraPermissionFlow`, `CameraViewfinder`, `PermissionDeniedFallback`, and the inline permission/camera rendering logic (this is now in `ScannerScreen`).

## 4. API Contracts

N/A — This task creates UI screen components and a navigator. There is no data API surface. All components are standard React function components with no props.

## 5. Test Plan

### Test setup
Manual verification on a physical device via the Expo dev client. Automated unit tests are not specified in the task spec and the project has no test runner configured.

### Verification tests (mapped to task verification criteria)

1. **App launches with tab bar** — Launch the app. A bottom tab bar with three tabs labeled "Scanner", "History", "Settings" must be visible.
2. **Tab switching** — Tap each tab. The corresponding screen content must render. Tapping "Scanner" shows the camera viewfinder (or permission flow). Tapping "History" shows placeholder content with "History" title. Tapping "Settings" shows placeholder content with "Settings" title.
3. **Scanner tab renders camera** — With camera permission granted, the Scanner tab must show the full-screen camera viewfinder.
4. **History placeholder content** — The History tab must display a title and a placeholder message.
5. **Settings placeholder content** — The Settings tab must display a title and a placeholder message.
6. **Permission flow still works** — On a fresh install (or after revoking camera permission), the Scanner tab must trigger the camera permission request alert. If denied, the fallback UI with the "Open Settings" button must render.

## 6. Implementation Order

1. **Create `screens/HistoryScreen.tsx`** — Standalone placeholder, no dependencies on other new files.
2. **Create `screens/SettingsScreen.tsx`** — Standalone placeholder, no dependencies on other new files.
3. **Create `screens/ScannerScreen.tsx`** — Extracts camera permission + viewfinder logic from `App.tsx` into a screen component. Depends on existing Phase 2 components.
4. **Create `navigation/TabNavigator.tsx`** — Imports all three screen components. Defines the tab navigator.
5. **Modify `App.tsx`** — Replace inline camera/permission rendering with `NavigationContainer` + `TabNavigator`. Remove now-unused direct imports.

## 7. Verification Commands

```bash
# TypeScript type-check (verifies all imports, types, and module resolution)
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx tsc --noEmit

# Lint check
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo lint

# Verify prebuild still succeeds (exit criteria #6 of phase spec)
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo prebuild --clean --no-install
```

## 8. Design Deviations

None.