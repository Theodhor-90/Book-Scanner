Now I have a complete picture of the codebase. This is a verification/integration-fix task (t04), not a feature-building task. Let me produce the implementation plan.

## 1. Deliverables

This is a verification and integration-fix task. No new files are created. Existing files are modified **only if** issues are discovered during verification.

| File | Action | Purpose |
|------|--------|---------|
| Any file from t01–t03 | Modify (if needed) | Fix TypeScript type errors, navigation typing issues, or component integration problems discovered during verification |

**Expected verification artifacts (not files):**
- Successful `npx expo prebuild` output confirming clean native project generation
- TypeScript compilation passing with zero errors
- Confirmation that all six phase exit criteria are met

## 2. Dependencies

- **t01, t02, t03**: All prior tasks in this phase must be complete (they are)
- **No new packages** — this task does not introduce any dependencies
- A physical iOS or Android device for manual camera/navigation testing (camera cannot be tested in simulator)
- Existing development environment with Node.js, npm, and Expo CLI

## 3. Implementation Details

This task performs structured verification across six scenarios and fixes any issues found.

### Verification Scenario 1: TypeScript Compilation

- **Purpose:** Ensure all source files compile without type errors
- **Action:** Run `npx tsc --noEmit` from the project root
- **What to check:** Zero errors in output
- **Potential fixes:** Resolve any type mismatches in navigation prop types, component prop interfaces, or import paths

### Verification Scenario 2: Build Verification (`npx expo prebuild`)

- **Purpose:** Confirm native project generation succeeds after all t01–t03 changes
- **Action:** Run `npx expo prebuild` (with `--clean` flag to regenerate from scratch)
- **What to check:** Command exits with code 0, both `ios/` and `android/` directories are generated
- **Potential fixes:** Resolve any config plugin conflicts, missing native module declarations, or `app.json` misconfigurations

### Verification Scenario 3: Tab Navigation

- **Purpose:** Confirm tapping each tab (Scanner, History, Settings) switches screens without errors
- **What to check:**
  - `TabNavigator.tsx` registers all three screens with correct names: `"Scanner"`, `"History"`, `"Settings"`
  - `App.tsx` wraps `TabNavigator` in `NavigationContainer`
  - Each screen component exports a valid React component (default export, returns JSX)
- **Potential fixes:** Correct any missing or mismatched screen names, fix component export issues

### Verification Scenario 4: Camera Rendering on Scanner Tab

- **Purpose:** Confirm the camera viewfinder renders full-screen when the Scanner tab is active
- **What to check:**
  - `ScannerScreen` uses `useCameraPermissionFlow` and conditionally renders `CameraViewfinder` when `permissionStatus === 'granted'`
  - `CameraViewfinder` receives `isActive` prop tied to `useIsFocused()` from `@react-navigation/native`
  - `CameraViewfinder` uses `StyleSheet.absoluteFill` for full-screen rendering
  - `Camera` component receives the `device` and `isActive` props correctly
- **Potential fixes:** Fix prop threading, style issues, or conditional rendering logic

### Verification Scenario 5: Camera Lifecycle on Tab Switch

- **Purpose:** Confirm the camera deactivates when navigating away from Scanner and reactivates on return
- **What to check:**
  - `ScannerScreen` calls `useIsFocused()` and passes the result as `isActive` to `CameraViewfinder`
  - `CameraViewfinder` passes `isActive` directly to the `<Camera>` component's `isActive` prop
  - When `isFocused` is `false`, `isActive` is `false`, causing the camera to stop
- **Potential fixes:** Ensure the `isActive` prop chain is unbroken from hook to Camera component

### Verification Scenario 6: Permission Flow in Tabbed Context

- **Purpose:** Confirm the permission prompt and denial fallback still work correctly inside the tabbed navigation
- **What to check:**
  - `useCameraPermissionFlow` hook checks `Camera.getCameraPermissionStatus()` synchronously on mount, then requests if `not-determined`
  - `ScannerScreen` renders `PermissionDeniedFallback` when status is `'denied'` or `'restricted'`
  - `PermissionDeniedFallback` provides a button that calls `Linking.openSettings()`
  - `AppState` listener in the hook re-checks permission when the app returns to foreground (after user grants in settings)
- **Potential fixes:** Fix any issues with the permission hook firing multiple times due to navigation re-renders, or fallback UI not displaying correctly

## 4. API Contracts

N/A — This task does not introduce or modify any API surfaces. It verifies that existing contracts between components are satisfied.

## 5. Test Plan

### Test Setup

No automated test framework is configured in this project. Verification is performed via:
1. Static analysis: TypeScript compiler (`npx tsc --noEmit`)
2. Build verification: Expo prebuild (`npx expo prebuild --clean`)
3. Manual on-device testing for camera and navigation scenarios

### Test Specifications

| # | Scenario | Method | Pass Criteria |
|---|----------|--------|---------------|
| 1 | TypeScript compilation | `npx tsc --noEmit` | Zero errors |
| 2 | Expo prebuild | `npx expo prebuild --clean` | Exit code 0, `ios/` and `android/` directories generated |
| 3 | Tab navigation switching | Manual: tap each tab on device | All three screens render, no JS errors in console |
| 4 | Scanner tab camera rendering | Manual: navigate to Scanner tab with granted permission | Full-screen camera viewfinder visible |
| 5 | Camera deactivation on tab away | Manual: navigate from Scanner to History | Camera feed stops (no resource consumption) |
| 6 | Camera reactivation on tab return | Manual: navigate from History back to Scanner | Camera feed resumes |
| 7 | Permission prompt on fresh install | Manual: fresh install on device | Alert with "Camera Access" title and rationale message appears |
| 8 | Permission denial fallback | Manual: deny camera permission | Fallback UI with "Open Settings" button displayed on Scanner tab |
| 9 | Permission grant from settings | Manual: open settings via fallback, grant permission, return to app | Camera viewfinder appears on Scanner tab |

## 6. Implementation Order

1. **Run TypeScript compilation check** (`npx tsc --noEmit`) — identify and fix any type errors in the codebase
2. **Run Expo prebuild** (`npx expo prebuild --clean`) — verify native project generation succeeds; fix any config issues
3. **Code review of component integration** — manually inspect the prop chain: `App.tsx` → `TabNavigator.tsx` → `ScannerScreen.tsx` → `CameraViewfinder.tsx` and the permission hook to confirm correct wiring
4. **Fix any issues discovered** in steps 1–3
5. **Re-run verification commands** after any fixes to confirm clean state

## 7. Verification Commands

```bash
# 1. TypeScript compilation — must produce zero errors
npx tsc --noEmit

# 2. Expo prebuild — must exit with code 0
npx expo prebuild --clean

# 3. Lint check — must pass
npm run lint
```

For manual on-device verification (cannot be automated in CI):
```bash
# Start the dev server
npx expo start --dev-client
```

## 8. Design Deviations

None.