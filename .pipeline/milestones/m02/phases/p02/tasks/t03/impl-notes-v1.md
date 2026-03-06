All verification passes. Here's the summary:

- **`screens/ScannerScreen.tsx`** — Modified:
  - Added `useIsbnScanner` import from `../hooks/useIsbnScanner`
  - Replaced `handleBarcodeDetected` callback with `handleIsbnScanned` (logs `'Scanned ISBN:'` + validated ISBN-13)
  - Called `useIsbnScanner(handleIsbnScanned)` to obtain `processBarcode`
  - Wired `processBarcode` to `CameraViewfinder`'s `onBarcodeDetected` prop
  - Removed old direct `console.log('Barcode detected:', ...)` handler