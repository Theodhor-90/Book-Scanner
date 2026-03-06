Now I have all the information I need. Let me produce the implementation plan.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `components/CameraViewfinder.tsx` | Create | A full-screen camera viewfinder component that uses `<Camera>` from `react-native-vision-camera` with the back-facing device obtained via `useCameraDevice('back')`, fills the entire screen with `StyleSheet.absoluteFill`, and handles the edge case where no back camera device is available. |
| 2 | `App.tsx` | Modify | Update the root component to use `useCameraPermissionFlow` and conditionally render `CameraViewfinder` (when granted), `PermissionDeniedFallback` (when denied/restricted), or nothing (when not-determined/pending prompt). This serves as the Scanner screen until the Navigation Shell phase adds tab navigation. |

## 2. Dependencies

- `react-native-vision-camera` — already installed (v4.7.3) from Task t01. Provides `Camera`, `useCameraDevice`.
- `hooks/useCameraPermissionFlow.ts` — already implemented from Tasks t02/t03. Provides `permissionStatus`.
- `components/PermissionDeniedFallback.tsx` — already implemented from Task t03. Provides the denied-state fallback UI.

No new packages need to be installed.

## 3. Implementation Details

### `components/CameraViewfinder.tsx`

**Purpose:** Renders the full-screen live camera feed from the back-facing camera.

**Exports:**
- `export default function CameraViewfinder(): React.JSX.Element` — the viewfinder component.

**Key logic:**
1. Call `useCameraDevice('back')` to obtain the default wide-angle back camera device. The return type is `CameraDevice | undefined`.
2. If `device` is `undefined` (no back camera available), render a centered `<Text>` message: "No camera device available."
3. If `device` is defined, render `<Camera device={device} isActive={true} style={StyleSheet.absoluteFill} />`.
4. Style: The component's root is a `<View style={StyleSheet.absoluteFill}>` wrapping the `<Camera>` (or the fallback text).

**Imports:**
- `Camera`, `useCameraDevice` from `react-native-vision-camera`
- `StyleSheet`, `View`, `Text` from `react-native`

### `App.tsx`

**Purpose:** Update the existing root component to act as the Scanner screen by wiring together the permission hook and viewfinder.

**Key logic:**
1. Call `useCameraPermissionFlow()` to get `permissionStatus`.
2. Conditional rendering based on `permissionStatus`:
   - `'granted'`: Render `<CameraViewfinder />`.
   - `'denied'` or `'restricted'`: Render `<PermissionDeniedFallback />`.
   - `'not-determined'`: Render an empty `<View>` (the alert prompt is being shown by the hook).
3. Wrap everything in a `<View style={{ flex: 1 }}>` container.
4. Keep the existing `<StatusBar style="auto" />` from `expo-status-bar`.

## 4. API Contracts

N/A — No external API surface. These are UI components consumed internally.

## 5. Test Plan

This task involves native camera hardware and requires physical device testing. There are no unit-testable logic paths beyond what is covered by the existing permission hook. Verification is done manually via the verification commands below.

**Manual test cases:**

1. **Camera renders on grant:** Launch app on physical device → grant camera permission → verify the live camera feed fills the entire screen from the back camera.
2. **Denied state shows fallback:** Launch app → deny camera permission → verify `PermissionDeniedFallback` is displayed (not the camera).
3. **Not-determined state shows blank:** On a fresh install, before the alert is dismissed, verify the screen is blank (no crash, no camera, no fallback).
4. **No back camera fallback:** (Edge case, difficult to test on real hardware) If `useCameraDevice('back')` returns `undefined`, the message "No camera device available." should be displayed.

## 6. Implementation Order

1. **Create `components/CameraViewfinder.tsx`** — The viewfinder component with `useCameraDevice('back')`, `<Camera>`, `StyleSheet.absoluteFill`, and the no-device fallback.
2. **Modify `App.tsx`** — Import the viewfinder, the permission hook, and the denied fallback. Replace the placeholder content with conditional rendering based on `permissionStatus`.

## 7. Verification Commands

```bash
# TypeScript type-check (no emit, just verify types)
npx tsc --noEmit

# Lint check
npx expo lint

# Prebuild to verify native configuration is still valid
npx expo prebuild --clean --no-install
```

Note: The live camera feed can only be verified on a physical device via `npx expo run:ios` or `npx expo run:android`. These commands require a connected device and are not suitable for automated CI verification.

## 8. Design Deviations

None.