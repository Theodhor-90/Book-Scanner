I now have all the context I need. Here is the complete task plan:

## 1. Deliverables

- **`screens/ScannerScreen.tsx`** (modify) — Add an `onBarcodeDetected` callback prop to the existing `<CameraViewfinder>` usage that logs the raw barcode value via `console.log` for end-to-end verification.

## 2. Dependencies

- **Task t01 completed** — `CameraViewfinder` already has the `onBarcodeDetected?: (barcodeValue: string) => void` prop in its interface, the `useCodeScanner` hook configured for EAN-13 and UPC-A, and the `codeScanner` prop wired to the `<Camera>` element. This is confirmed in the current source at `components/CameraViewfinder.tsx`.
- **No new packages** — This task uses only `console.log`; no additional dependencies are required.
- **Physical device** — Verification of the barcode detection pipeline requires running on a physical device with a camera.

## 3. Implementation Details

### `screens/ScannerScreen.tsx` (modify)

**Purpose:** Wire the `CameraViewfinder`'s `onBarcodeDetected` callback to a `console.log` statement so that detected barcode values are visible in the Metro bundler console, proving the end-to-end detection pipeline works from camera → MLKit → `useCodeScanner` → `onCodeScanned` → `onBarcodeDetected` → screen.

**Current state:** The file renders `<CameraViewfinder isActive={isFocused} />` without passing `onBarcodeDetected`. No imports need to change — the component is already imported as `CameraViewfinder` from `../components/CameraViewfinder`.

**Changes:**

1. Define a callback function inside the `ScannerScreen` component body that calls `console.log('Barcode detected:', barcodeValue)`. Use the `useCallback` hook from React to memoize the callback (prevents unnecessary re-creation on each render, which would cause the `useCodeScanner` hook inside `CameraViewfinder` to reinitialize). Import `useCallback` from `react`.

2. Pass the callback as the `onBarcodeDetected` prop to `<CameraViewfinder>`.

**Exports:** The file continues to export `ScannerScreen` as the default export. No new exports.

**Interfaces/contracts:**
- The callback signature matches `CameraViewfinderProps.onBarcodeDetected`: `(barcodeValue: string) => void`
- The callback is intentionally minimal — only `console.log`. No validation, deduplication, or feedback logic (those are Phase 2 and Phase 3 concerns).

**Key logic:**
```typescript
import { useCallback } from 'react';
// ... existing imports ...

export default function ScannerScreen() {
  // ... existing hooks ...

  const handleBarcodeDetected = useCallback((barcodeValue: string) => {
    console.log('Barcode detected:', barcodeValue);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {permissionStatus === 'granted' && (
        <CameraViewfinder isActive={isFocused} onBarcodeDetected={handleBarcodeDetected} />
      )}
      {/* ... rest unchanged ... */}
    </View>
  );
}
```

## 4. API Contracts

N/A — This task adds no new API surface. It consumes the existing `onBarcodeDetected` callback prop defined by `CameraViewfinder` in Task t01.

**Callback contract (consumed, not created):**
- **Input:** `barcodeValue: string` — the raw barcode string value extracted from the first detected code (e.g., `"9780141036144"`)
- **Output:** `void` — the callback logs to console and returns nothing

## 5. Test Plan

This task has no automated unit tests. The codebase has no existing test runner configured (no Jest/Vitest in `package.json`, no test scripts). The task spec explicitly frames this as a "temporary logging callback for verification purposes."

**Manual verification on a physical device:**

1. **Detection logging** — Build and run the app on a physical device. Point the camera at a book's ISBN barcode. Verify that the Metro bundler console shows `Barcode detected: <isbn-value>` with the correct decoded ISBN string.

2. **Batch mode preserved** — After a barcode is detected and logged, verify the camera viewfinder remains active and continues showing the live feed. The screen should not navigate away or freeze.

3. **Non-targeted formats ignored** — Point the camera at a non-ISBN barcode (e.g., a QR code or Code 128 barcode). Verify that no `Barcode detected:` log appears — only EAN-13 and UPC-A are configured.

4. **Navigation preserved** — After detecting a barcode, switch to the History and Settings tabs, then return to Scanner. Verify the camera reactivates and barcode detection continues working.

5. **Permission flow unaffected** — On a fresh install (or after revoking camera permission), verify the permission request flow still works correctly and the fallback UI shows when permission is denied.

## 6. Implementation Order

1. **Modify `screens/ScannerScreen.tsx`** — Add `useCallback` import, define the `handleBarcodeDetected` callback, and pass it as `onBarcodeDetected` to `<CameraViewfinder>`.

That is the single implementation step. This is a minimal wiring task.

## 7. Verification Commands

```bash
# 1. TypeScript compilation check — verifies the modified file has no type errors
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx tsc --noEmit

# 2. Lint check — verifies no lint violations in the modified file
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo lint

# 3. Expo prebuild check — verifies the project still generates native projects correctly
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo prebuild --no-install --platform ios 2>&1 | tail -5
```

Note: Full end-to-end verification (barcode detection producing console output) requires running on a physical device and cannot be automated via shell commands.

## 8. Design Deviations

**Deviation: Memoizing the callback with `useCallback`**

- **What the task spec requires:** The spec says "The callback should log the raw barcode value using `console.log`" with no mention of memoization.
- **Why a plain inline callback is problematic:** The `CameraViewfinder` component passes the `onBarcodeDetected` callback into the `useCodeScanner` hook's `onCodeScanned` closure. If `onBarcodeDetected` changes reference on every render of `ScannerScreen`, it causes `CameraViewfinder` to re-render, which reinitializes `useCodeScanner` with a new config object on each render cycle. Since `useCodeScanner` likely memoizes its configuration, a changing callback reference can cause unnecessary reconfiguration of the code scanner. Wrapping in `useCallback` with an empty dependency array ensures a stable reference.
- **Alternative chosen:** Use `useCallback(() => { console.log('Barcode detected:', barcodeValue); }, [])` to produce a stable function reference. This is a standard React practice for callbacks passed to child components and does not add complexity or violate scope.