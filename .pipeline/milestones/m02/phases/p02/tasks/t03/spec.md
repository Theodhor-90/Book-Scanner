# Task: Integrate useIsbnScanner into ScannerScreen

## Objective

Update `screens/ScannerScreen.tsx` to use the `useIsbnScanner` hook, replacing the temporary `console.log` barcode handler with a validated, deduplicated ISBN pipeline. After this task, raw barcodes from the camera flow through ISBN validation and deduplication before reaching the screen-level handler.

## Deliverables

- **`screens/ScannerScreen.tsx`** — Updated file:
  - Import and call `useIsbnScanner` from `hooks/useIsbnScanner.ts`
  - Wire `CameraViewfinder`'s `onBarcodeDetected` prop to the hook's `processBarcode` function
  - Provide an `onIsbnScanned` callback that logs the validated ISBN-13 value (e.g., `console.log('Scanned ISBN:', isbn)`) — this callback will be replaced by Phase 3 (Scan Feedback) with toast/haptic/sound triggers
  - Remove the previous temporary `handleBarcodeDetected` function that directly logged raw barcode values

## Implementation Details

- The `ScannerScreen` component currently has a `handleBarcodeDetected` callback passed to `CameraViewfinder`'s `onBarcodeDetected` prop that does a direct `console.log` of the raw barcode value (established in Phase 1 / m02-p01)
- Replace this with the `useIsbnScanner` hook: call the hook with an `onIsbnScanned` callback, and pass `processBarcode` as `CameraViewfinder`'s `onBarcodeDetected`
- The screen should not contain any ISBN validation or deduplication logic directly — that is all encapsulated in the hook
- The `console.log` in the `onIsbnScanned` callback is a deliberate placeholder for Phase 3 feedback integration

## Dependencies

- **Task 1** — `utils/isbn.ts` must exist (imported by the hook)
- **Task 2** — `hooks/useIsbnScanner.ts` must exist and export the hook
- **Phase 1 (Barcode Detection)** — `CameraViewfinder` component with `onBarcodeDetected` callback prop and `ScannerScreen` wiring must be in place

## Verification

1. `ScannerScreen.tsx` uses `useIsbnScanner` hook instead of direct barcode handling
2. `CameraViewfinder`'s `onBarcodeDetected` is wired to the hook's `processBarcode`
3. Valid ISBN barcodes scanned on a physical device produce a console log with the ISBN-13 value
4. Invalid/non-ISBN barcodes produce no console output
5. Duplicate ISBNs within the 3-second cooldown window produce no console output
6. The temporary `console.log` handler from Phase 1 is removed
7. No direct ISBN validation or deduplication logic exists in `ScannerScreen.tsx` — all encapsulated in the hook