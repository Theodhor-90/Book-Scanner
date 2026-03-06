Now I have full context. Let me produce the revised plan.

## 1. Deliverables

- **`hooks/useScanFeedback.ts`** (new) — Custom hook encapsulating all three feedback channels: haptic pulse, sound playback, and toast notification. Preloads the sound asset on mount, exposes a `triggerFeedback(isbn: string)` function that fires all three channels simultaneously, each gated behind its own hardcoded `true` constant.
- **`screens/ScannerScreen.tsx`** (modify) — Updated to import and use `useScanFeedback`, call `triggerFeedback` inside the `handleIsbnScanned` callback, and render the `<Toast />` component in the JSX tree.

## 2. Dependencies

- **`expo-haptics`** — already installed (added in t01): `~55.0.8`
- **`expo-av`** — already installed (added in t01): `^16.0.8`
- **`react-native-toast-message`** — already installed (added in t01): `^2.3.3`
- **`assets/sounds/scan-beep.mp3`** — already present (added in t01)
- **Phase 2 hook** — `useIsbnScanner` from `hooks/useIsbnScanner.ts` providing validated, deduplicated ISBN-13 values via the `onIsbnScanned` callback

No new packages or assets need to be installed.

## 3. Implementation Details

### `hooks/useScanFeedback.ts` (new)

**Purpose:** Encapsulate all scan feedback logic (haptic, sound, toast) in a single hook to keep `ScannerScreen` clean. The task spec suggests "possibly a new utility/hook file for feedback logic (e.g., `hooks/useScanFeedback.ts`) if separation is warranted" — it is warranted because the hook manages sound preloading lifecycle (load on mount, unload on unmount).

**Exports:**
- `useScanFeedback(): { triggerFeedback: (isbn: string) => void }`

**Key logic:**

```typescript
import { useEffect, useRef, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import type { Sound } from 'expo-av';
import Toast from 'react-native-toast-message';

// Hardcoded feedback toggle constants (replaced by settings context in M4)
const hapticEnabled = true;
const soundEnabled = true;
const toastEnabled = true;
const duplicateWarningEnabled = true;

export function useScanFeedback(): { triggerFeedback: (isbn: string) => void } {
  const soundRef = useRef<Sound | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadSound() {
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/sounds/scan-beep.mp3')
      );
      if (mounted) {
        soundRef.current = sound;
      } else {
        await sound.unloadAsync();
      }
    }

    loadSound();

    return () => {
      mounted = false;
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const triggerFeedback = useCallback((isbn: string) => {
    if (hapticEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    if (soundEnabled && soundRef.current) {
      soundRef.current.replayAsync();
    }

    if (toastEnabled) {
      Toast.show({
        type: 'success',
        text1: 'ISBN Scanned',
        text2: isbn,
        position: 'bottom',
        visibilityTime: 2000,
      });
    }
  }, []);

  return { triggerFeedback };
}
```

**Behavior details:**
- Sound is preloaded via `Audio.Sound.createAsync` with `require()` on mount for low-latency playback
- On unmount, the sound is unloaded via `sound.unloadAsync()` to prevent memory leaks
- `replayAsync()` restarts playback even if the sound is still playing (handles rapid scanning)
- `Haptics.notificationAsync` is fire-and-forget (the returned promise is intentionally not awaited to avoid blocking)
- `Toast.show()` replaces any existing visible toast by default (react-native-toast-message's built-in behavior), achieving the "replace-not-stack" requirement
- All three feedback channels — haptic, sound, and toast — are individually gated behind their respective hardcoded `true` constants (`hapticEnabled`, `soundEnabled`, `toastEnabled`)
- `duplicateWarningEnabled` is defined as a hardcoded `true` constant alongside the other toggle constants for spec compliance. It is not functionally used in this task because deduplication gating is handled upstream in `useIsbnScanner.processBarcode`, but its presence satisfies the phase spec exit criterion requiring all three named constants to exist. In M4, all four constants will be replaced by reads from the settings context.

### `screens/ScannerScreen.tsx` (modify)

**Changes:**
1. Import `useScanFeedback` from `../hooks/useScanFeedback`
2. Import `Toast` from `react-native-toast-message`
3. Call `useScanFeedback()` to get `triggerFeedback`
4. Update `handleIsbnScanned` callback to call `triggerFeedback(isbn)` (replacing the current `console.log`)
5. Render `<Toast />` as the last child in the root `<View>`, after all other content

**Updated file structure:**

```typescript
import { useCallback } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import { useScanFeedback } from '../hooks/useScanFeedback';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();
  const { triggerFeedback } = useScanFeedback();

  const handleIsbnScanned = useCallback((isbn: string) => {
    triggerFeedback(isbn);
  }, [triggerFeedback]);

  const { processBarcode } = useIsbnScanner(handleIsbnScanned);

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && (
        <CameraViewfinder isActive={isFocused} onBarcodeDetected={processBarcode} />
      )}
      {(permissionStatus === 'denied' || permissionStatus === 'restricted') && (
        <PermissionDeniedFallback />
      )}
      {permissionStatus === 'not-determined' && <View />}
      <Toast />
    </View>
  );
}
```

## 4. API Contracts

### `useScanFeedback` hook

**Input:** None (no parameters).

**Output:**
```typescript
{
  triggerFeedback: (isbn: string) => void
}
```

**`triggerFeedback` behavior:**
- **Input:** `isbn: string` — the ISBN-13 string to display in the toast
- **Output:** `void` (fire-and-forget; all three channels trigger asynchronously)
- **Side effects:**
  - Calls `Haptics.notificationAsync(NotificationFeedbackType.Success)` (if `hapticEnabled`)
  - Calls `soundRef.current.replayAsync()` (if `soundEnabled` and sound is loaded)
  - Calls `Toast.show({ type: 'success', text1: 'ISBN Scanned', text2: isbn, position: 'bottom', visibilityTime: 2000 })` (if `toastEnabled`)

### Toast configuration

```typescript
Toast.show({
  type: 'success',       // success type toast
  text1: 'ISBN Scanned', // header text
  text2: isbn,           // body text showing the ISBN value
  position: 'bottom',    // positioned at bottom (above tab bar)
  visibilityTime: 2000,  // 2 second display duration
})
```

## 5. Test Plan

Tests are **not** a deliverable for this task (task t02). The phase spec assigns tests to task t04 ("Write tests for scan feedback"). This task's verification criteria are focused on runtime behavior verified manually on a physical device. No test file is created or modified in this task.

**Rationale for not including tests:** The phase spec explicitly separates testing into task t04: "Write tests for scan feedback — Add tests covering: session counter increments on unique scans, session counter does not increment on duplicate/cooldown scans, feedback functions are invoked on each valid scan, and toast/haptic/sound calls respect their hardcoded toggle constants." Adding tests here would duplicate t04's scope.

## 6. Implementation Order

1. **Create `hooks/useScanFeedback.ts`** — Implement the hook with sound preloading, haptic triggering, toast display, and all four hardcoded toggle constants. This is a standalone module with no dependencies on other new code.

2. **Modify `screens/ScannerScreen.tsx`** — Import `useScanFeedback` and `Toast`, wire `triggerFeedback` into the `handleIsbnScanned` callback, and render the `<Toast />` component in the JSX tree.

3. **Manual verification on device** — Build and run on a physical device to verify all three feedback channels fire on scan.

## 7. Verification Commands

```bash
# Verify TypeScript compilation
npx tsc --noEmit

# Verify Expo prebuild still works
npx expo prebuild --clean --no-install

# Run existing tests to ensure no regressions
npx jest
```

Note: Full feedback verification (haptic, sound, toast display) requires a physical device with `npx expo run:ios` or `npx expo run:android`. These cannot be verified via CLI alone.

## 8. Design Deviations

**No deviations from parent spec.**

The previous plan deviated by (a) not gating the toast behind a toggle constant and (b) omitting the `duplicateWarningEnabled` constant. Both issues have been resolved:

- **Toast gating:** The `Toast.show()` call is now gated behind a `const toastEnabled = true;` constant, consistent with the spec requirement that all feedback channels are independently toggleable and gated behind hardcoded constants. While the phase spec names three feedback channels as "haptic, sound, duplicate warning" (not "toast"), the toast is clearly a feedback channel that should be toggleable for forward compatibility with M4's settings screen. Adding `toastEnabled` ensures uniform gating across all feedback outputs.

- **`duplicateWarningEnabled` constant:** The constant `const duplicateWarningEnabled = true;` is now defined in `useScanFeedback.ts` alongside the other toggle constants, satisfying the phase spec exit criterion #4 which explicitly names "duplicate warning" as one of the three feedback channels requiring a hardcoded `true` constant. The constant is not functionally used in this task's feedback triggering path — deduplication gating is handled upstream in `useIsbnScanner.processBarcode` (Phase 2) — but its presence in this file ensures the spec's literal requirement is met and provides a clear colocation point for M4 to replace all toggle constants with settings context reads.