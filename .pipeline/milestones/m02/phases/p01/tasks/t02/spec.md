# Task: Wire `ScannerScreen` to log detected barcodes

## Objective

Update the `ScannerScreen` to pass an `onBarcodeDetected` callback to the `CameraViewfinder` component that logs the raw barcode value, providing an end-to-end verification path confirming barcode values flow from the camera code scanner to the screen.

## Deliverables

1. **Updated `screens/ScannerScreen.tsx`** — Pass an `onBarcodeDetected` callback prop to the `CameraViewfinder` component. The callback should log the raw barcode value using `console.log` (e.g., `console.log('Barcode detected:', barcodeValue)`). This is a temporary logging callback for verification purposes — downstream phases (ISBN Validation & Deduplication, Scan Feedback) will replace it with full scan processing logic.

## Files to Modify

- `screens/ScannerScreen.tsx` — Add `onBarcodeDetected` callback prop to the `CameraViewfinder` usage

## Key Implementation Details

- The `onBarcodeDetected` callback signature is `(barcodeValue: string) => void` as defined by `CameraViewfinder` in Task t01
- This is intentionally minimal — just a `console.log` call to prove the detection pipeline works end-to-end
- The callback serves as a verification mechanism: on a physical device, pointing the camera at an ISBN barcode should produce the decoded value in the console output
- Do NOT add any validation, deduplication, or feedback logic — those belong to Phase 2 (ISBN Validation & Deduplication) and Phase 3 (Scan Feedback)

## Dependencies

- **Task t01** must be complete: `CameraViewfinder` must have the `onBarcodeDetected` callback prop and `useCodeScanner` integration in place

## Verification Criteria

1. `ScannerScreen.tsx` passes an `onBarcodeDetected` prop to `CameraViewfinder`
2. The callback logs the detected barcode value via `console.log`
3. On a physical device, pointing the camera at an ISBN barcode produces the decoded barcode value in the console/log output
4. Non-targeted barcode formats (anything other than EAN-13 and UPC-A) are not reported
5. The camera viewfinder continues to display the live feed after detection (batch mode behavior preserved)
6. Existing navigation and permission handling remain functional