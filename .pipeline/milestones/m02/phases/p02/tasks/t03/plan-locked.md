I now have all the context needed to produce the implementation plan. Here it is:

## 1. Deliverables

- **`screens/ScannerScreen.tsx`** — Modified. Replace the temporary `handleBarcodeDetected` callback with the `useIsbnScanner` hook. Wire `CameraViewfinder`'s `onBarcodeDetected` to the hook's `processBarcode` function, and provide an `onIsbnScanned` callback that logs validated ISBN-13 values as a placeholder for Phase 3 feedback.

## 2. Dependencies

- **Task 1 (`utils/isbn.ts`)** — Already completed and merged. Required by the `useIsbnScanner` hook.
- **Task 2 (`hooks/useIsbnScanner.ts`)** — Already completed and merged. The hook this task wires into the screen.
- **Phase 1 (Barcode Detection)** — `CameraViewfinder` component with `onBarcodeDetected` prop and `ScannerScreen` wiring are in place.
- **No new packages required.** All dependencies are already installed.

## 3. Implementation Details

### `screens/ScannerScreen.tsx` (modified)

**Purpose:** Wire the `useIsbnScanner` hook into the scanner screen so raw barcodes flow through ISBN validation and deduplication before reaching the screen-level handler.

**Changes:**

1. **Remove** the `useCallback` import (no longer needed — the hook manages its own memoization).
2. **Add** import of `useIsbnScanner` from `../hooks/useIsbnScanner`.
3. **Remove** the `handleBarcodeDetected` callback defined via `useCallback`.
4. **Add** a `handleIsbnScanned` callback defined via `useCallback` that logs: `console.log('Scanned ISBN:', isbn)`. This serves as the placeholder for Phase 3 feedback.
5. **Call** `useIsbnScanner(handleIsbnScanned)` to obtain `{ processBarcode }`.
6. **Replace** `onBarcodeDetected={handleBarcodeDetected}` with `onBarcodeDetected={processBarcode}` on the `CameraViewfinder` component.

**Resulting component structure:**

```typescript
import { useCallback } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useCameraPermissionFlow } from '../hooks/useCameraPermissionFlow';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import CameraViewfinder from '../components/CameraViewfinder';
import PermissionDeniedFallback from '../components/PermissionDeniedFallback';

export default function ScannerScreen() {
  const { permissionStatus } = useCameraPermissionFlow();
  const isFocused = useIsFocused();

  const handleIsbnScanned = useCallback((isbn: string) => {
    console.log('Scanned ISBN:', isbn);
  }, []);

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
    </View>
  );
}
```

**Key points:**
- `handleIsbnScanned` is wrapped in `useCallback` with an empty dependency array to maintain a stable reference, preventing unnecessary re-renders of `useIsbnScanner`'s internal `processBarcode`.
- No ISBN validation or deduplication logic exists in this file — it is fully encapsulated in `useIsbnScanner`.
- The `console.log('Scanned ISBN:', isbn)` is a deliberate placeholder for Phase 3.

## 4. API Contracts

N/A — This task modifies an existing screen component's internal wiring. No new exports, props, or public interfaces are introduced.

## 5. Test Plan

This task does not require new test files. The behavioral correctness of ISBN validation and deduplication is already fully covered by `__tests__/isbn.test.ts` and `__tests__/useIsbnScanner.test.ts` from tasks t01 and t02.

**Verification approach:**

1. **Existing tests pass** — Run `npx jest` to confirm that all existing tests still pass after the `ScannerScreen.tsx` modification (ensures no imports were broken or regressions introduced).
2. **Static analysis** — Run `npx tsc --noEmit` to confirm the updated file has no TypeScript errors.
3. **Code inspection** — Verify through reading the file that:
   - `useIsbnScanner` is imported and called
   - `processBarcode` is passed to `CameraViewfinder`'s `onBarcodeDetected`
   - No direct ISBN validation/deduplication logic exists in the screen
   - The old `handleBarcodeDetected` with raw `console.log` is removed
4. **On-device verification** (manual, on a physical device) — Scan an ISBN barcode and observe `console.log('Scanned ISBN:', ...)` in the Metro bundler logs; scan a non-ISBN barcode and confirm no log output; scan the same ISBN twice within 3 seconds and confirm only one log.

## 6. Implementation Order

1. **Modify `screens/ScannerScreen.tsx`** — Apply all changes described in section 3:
   - Add `useIsbnScanner` import
   - Replace `handleBarcodeDetected` with `handleIsbnScanned` + hook call
   - Wire `processBarcode` to `CameraViewfinder`'s `onBarcodeDetected`
2. **Run TypeScript check** — `npx tsc --noEmit` to verify no type errors
3. **Run existing tests** — `npx jest` to verify no regressions

## 7. Verification Commands

```bash
# TypeScript compilation check (no emit, just type-check)
npx tsc --noEmit

# Run all existing unit tests
npx jest

# Verify the updated file contains the expected hook usage
grep -n 'useIsbnScanner' screens/ScannerScreen.tsx

# Verify the old raw barcode handler is removed
grep -c 'handleBarcodeDetected' screens/ScannerScreen.tsx
# Expected output: 0
```

## 8. Design Deviations

None.