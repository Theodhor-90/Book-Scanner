# Task: Enable code scanner in `app.json` and add `useCodeScanner` to `CameraViewfinder`

## Objective

Update the Expo build configuration to bundle the MLKit barcode model, then integrate the `useCodeScanner` hook into the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcodes from the live camera feed, surfacing detected barcode values via a new callback prop.

## Deliverables

1. **Updated `app.json`** — Add `enableCodeScanner: true` to the existing `react-native-vision-camera` plugin config entry. The current entry is `["react-native-vision-camera", { "cameraPermissionText": "..." }]`; update it to `["react-native-vision-camera", { "cameraPermissionText": "...", "enableCodeScanner": true }]`. This bundles the MLKit barcode model (~2.4 MB) with the app for reliable offline scanning.

2. **Updated `components/CameraViewfinder.tsx`** — Make the following changes:
   - Import `useCodeScanner` from `react-native-vision-camera`
   - Add an optional `onBarcodeDetected?: (barcodeValue: string) => void` prop to the component's props interface
   - Call `useCodeScanner` with configuration: `{ codeTypes: ['ean-13', 'upc-a'], onCodeScanned: (codes) => { ... } }`
   - In the `onCodeScanned` callback, extract `codes[0].value` and invoke `onBarcodeDetected` with that string value
   - Pass the returned `CodeScanner` object to the existing `<Camera>` element via its `codeScanner` prop
   - Do NOT create a new component — modify the existing `<Camera>` element in place

## Files to Modify

- `app.json` — Add `enableCodeScanner: true` to the vision-camera plugin config
- `components/CameraViewfinder.tsx` — Add `useCodeScanner` hook integration and `onBarcodeDetected` callback prop

## Key Implementation Details

- `react-native-vision-camera` v4.7.3 is already installed; the built-in `CodeScanner` API uses Google MLKit under the hood, so **no additional barcode scanning package** needs to be installed
- The `useCodeScanner` hook is the correct v4 API — do NOT use the deprecated `vision-camera-code-scanner` package
- The `codeTypes` array must be exactly `['ean-13', 'upc-a']` to match ISBN barcode formats
- The `onBarcodeDetected` prop must be optional so the component remains backwards-compatible
- The `enableCodeScanner` Expo config plugin option defaults to `false`; setting it to `true` is required for the MLKit model to be bundled

## Dependencies

- **Milestone 1 complete**: Expo project with custom dev client, `react-native-vision-camera` v4.7.3, `CameraViewfinder` component, camera permission handling, and tab navigation shell all in place
- No prior tasks in this phase (this is the first task)

## Verification Criteria

1. `enableCodeScanner: true` is present in `app.json` under the `react-native-vision-camera` plugin config
2. `useCodeScanner` hook is imported and called in `CameraViewfinder.tsx` with `codeTypes: ['ean-13', 'upc-a']`
3. The `codeScanner` prop is passed to the `<Camera>` element
4. The `onBarcodeDetected` callback prop is defined in the component's props interface as optional
5. `onCodeScanned` extracts `codes[0].value` and forwards it to `onBarcodeDetected`
6. `npx expo prebuild` completes without errors
7. Existing camera viewfinder functionality (live feed, permission handling) is not broken