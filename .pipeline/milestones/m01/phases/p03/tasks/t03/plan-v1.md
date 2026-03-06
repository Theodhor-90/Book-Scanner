Good — no project-level tests exist yet. Now I have a complete understanding of the codebase. Let me produce the plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `components/CameraViewfinder.tsx` | Modify | Add an `isActive` prop that controls the `<Camera>` component's `isActive` value, replacing the hardcoded `true`. |
| `screens/ScannerScreen.tsx` | Modify | Import `useIsFocused` from `@react-navigation/native` and pass the focused state to `CameraViewfinder` via the new `isActive` prop. |

## 2. Dependencies

No new packages are required. The `useIsFocused` hook is already available from `@react-navigation/native` (installed in t01, version `^7.1.33`).

## 3. Implementation Details

### `components/CameraViewfinder.tsx`

**Purpose:** Accept an `isActive` prop so the parent can control camera activation.

**Changes:**
- Define a props interface: `interface CameraViewfinderProps { isActive: boolean; }`
- Change the default export signature from `function CameraViewfinder()` to `function CameraViewfinder({ isActive }: CameraViewfinderProps)`
- Replace the hardcoded `isActive={true}` on `<Camera>` with `isActive={isActive}`

**Exports:** `default function CameraViewfinder` (unchanged export type)

**Full file after modification:**
```tsx
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { StyleSheet, View, Text } from 'react-native';

interface CameraViewfinderProps {
  isActive: boolean;
}

export default function CameraViewfinder({ isActive }: CameraViewfinderProps) {
  const device = useCameraDevice('back');

  if (!device) {
    return (
      <View style={styles.container}>
        <Text>No camera device available.</Text>
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camera device={device} isActive={isActive} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

### `screens/ScannerScreen.tsx`

**Purpose:** Use `useIsFocused()` to detect when the Scanner tab is active and pass the result to `CameraViewfinder` so the camera deactivates on tab switch.

**Changes:**
- Import `useIsFocused` from `@react-navigation/native`
- Call `const isFocused = useIsFocused();` inside the component
- Pass `isActive={isFocused}` to `<CameraViewfinder />`

**Exports:** `default function ScannerScreen` (unchanged)

**Full file after modification:**
```tsx
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && <CameraViewfinder isActive={isFocused} />}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
    </View>
  );
}
```

## 4. API Contracts

### `CameraViewfinder` component props

```typescript
interface CameraViewfinderProps {
  isActive: boolean;  // Controls whether the camera device is active
}
```

- `isActive: true` — Camera is streaming, consuming device resources
- `isActive: false` — Camera is deactivated, no resource consumption

No other API surfaces are introduced.

## 5. Test Plan

### Test Setup

No test framework is currently installed in the project (no Jest, no testing scripts in `package.json`). Testing is performed via TypeScript compilation checks and manual on-device verification.

### TypeScript Compilation Test

**What:** Verify all modified files compile without type errors.
**How:** Run `npx tsc --noEmit` from the project root.
**Expected:** Zero errors.

### Manual Verification Tests

1. **Camera deactivates on tab away:** Launch the app on a physical device. Observe the Scanner tab shows the live camera feed. Switch to the History tab. Verify the device camera indicator (iOS green dot) turns off and the camera is no longer consuming resources.

2. **Camera reactivates on tab return:** From the History or Settings tab, tap the Scanner tab. Verify the camera feed resumes without flicker or crash.

3. **Rapid tab switching:** Quickly switch between all three tabs multiple times in succession. Verify no crash, no render error, and the camera reliably activates when returning to Scanner.

4. **Permission flow unaffected:** On a fresh install (or after resetting permissions), launch the app. Verify the camera permission prompt still appears. Deny the permission and verify the fallback UI displays. These behaviors must be unchanged by the lifecycle changes.

## 6. Implementation Order

1. **Modify `components/CameraViewfinder.tsx`** — Add the `isActive` prop and wire it to the `<Camera>` component's `isActive` prop.
2. **Modify `screens/ScannerScreen.tsx`** — Import `useIsFocused`, call it, and pass the result to `<CameraViewfinder isActive={isFocused} />`.
3. **Run TypeScript compilation** — Verify no type errors.

## 7. Verification Commands

```bash
# TypeScript compilation check (no emit, type-check only)
npx tsc --noEmit

# Lint check
npx expo lint

# Prebuild check (ensures native project generation still succeeds)
npx expo prebuild --clean --no-install
```

## 8. Design Deviations

None.

The task spec recommends `useIsFocused()` + `isActive` as the preferred pattern, and this plan follows that approach exactly. The only design choice is threading the focused state through a prop on `CameraViewfinder` rather than calling `useIsFocused()` directly inside `CameraViewfinder`. This keeps `CameraViewfinder` a pure presentational component that doesn't depend on navigation context, which is the cleaner pattern and aligns with the existing component structure where `ScannerScreen` is the navigation-aware container.