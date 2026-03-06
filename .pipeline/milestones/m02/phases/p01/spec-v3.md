# Phase 1: Barcode Detection

## Goal

Install and configure MLKit-based barcode detection on the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcode formats, and extract the raw barcode string value from detection results via a callback, bridging the live camera feed from Milestone 1 to barcode data extraction for downstream phases.

## Design Decisions

1. **Built-in `CodeScanner` API (react-native-vision-camera v4)** — The milestone spec calls for Google MLKit barcode detection via the `vision-camera-code-scanner` package. However, `react-native-vision-camera` v4 (already installed at v4.7.3) ships with a built-in `CodeScanner` API that uses Google MLKit under the hood, making the separate `vision-camera-code-scanner` package unnecessary and incompatible. The built-in API is accessed by passing a `codeScanner` prop directly to the `<Camera>` component. This phase uses the v4 built-in `CodeScanner` API to fulfill the milestone's MLKit barcode detection requirement. No additional barcode scanning package is installed.

2. **Exact API surface: `useCodeScanner` hook** — The `react-native-vision-camera` v4 package exports a `useCodeScanner` hook. This hook accepts a configuration object with `codeTypes` (an array of barcode format strings) and an `onCodeScanned` callback. It returns a `CodeScanner` object that is passed to the `<Camera>` component's `codeScanner` prop. The specific usage pattern is:
   ```typescript
   import { useCodeScanner } from 'react-native-vision-camera';
   
   const codeScanner = useCodeScanner({
     codeTypes: ['ean-13', 'upc-a'],
     onCodeScanned: (codes) => {
       // codes[0].value contains the raw barcode string
     },
   });
   
   <Camera codeScanner={codeScanner} ... />
   ```

3. **Frame processor on existing `CameraViewfinder`** — The barcode detection will be added to the existing `Camera` component in `components/CameraViewfinder.tsx` rather than creating a new component. The component currently renders a plain `<Camera>` with `device` and `isActive` props; the `codeScanner` prop will be added to this same `<Camera>` element.

4. **Callback-based API via `onBarcodeDetected` prop** — `CameraViewfinder` will accept a new optional `onBarcodeDetected` callback prop. When the code scanner detects a barcode, it invokes this callback with the raw barcode string value. This keeps detection decoupled from validation (Phase 2) and feedback (Phase 3).

5. **Detection limited to EAN-13 and UPC-A** — The `codeTypes` configuration will be set to `['ean-13', 'upc-a']`, matching the ISBN barcode formats specified in the milestone. All other barcode types are ignored at the detection level.

6. **Enable code scanner in Expo config plugin** — The `react-native-vision-camera` v4 Expo config plugin accepts an `enableCodeScanner` boolean option (default: `false`). When `false`, the MLKit barcode model is not bundled with the app — Android devices without Google Play Services cannot use the code scanner at all, and devices with Play Services must download the MLKit model on-the-fly, adding latency on first use. The existing `app.json` plugin entry currently only passes `cameraPermissionText`. It must be updated to include `enableCodeScanner: true` so the MLKit barcode model (~2.4 MB) is bundled with the app for reliable offline scanning. The exact config change: update the plugin array entry from `["react-native-vision-camera", { "cameraPermissionText": "..." }]` to `["react-native-vision-camera", { "cameraPermissionText": "...", "enableCodeScanner": true }]`.

## Tasks

1. **Enable code scanner in `app.json` and add `useCodeScanner` to `CameraViewfinder`** — First, update `app.json` to add `enableCodeScanner: true` to the existing `react-native-vision-camera` plugin config entry. The current plugin entry is `["react-native-vision-camera", { "cameraPermissionText": "..." }]`; update it to `["react-native-vision-camera", { "cameraPermissionText": "...", "enableCodeScanner": true }]`. Then, in `components/CameraViewfinder.tsx`, import `useCodeScanner` from `react-native-vision-camera`. Call `useCodeScanner` with `codeTypes: ['ean-13', 'upc-a']` and an `onCodeScanned` callback. Pass the returned `CodeScanner` object to the existing `<Camera>` element via its `codeScanner` prop. Add an optional `onBarcodeDetected?: (barcodeValue: string) => void` prop to the `CameraViewfinder` component's props interface. In the `onCodeScanned` callback, extract `codes[0].value` and invoke `onBarcodeDetected` with that string. Verify that `npx expo prebuild` still succeeds and that the existing camera functionality is not broken. Deliverables: updated `app.json` with `enableCodeScanner: true` in the vision-camera plugin config; updated `CameraViewfinder.tsx` with `useCodeScanner` integration and `onBarcodeDetected` callback prop.

2. **Wire `ScannerScreen` to log detected barcodes** — Update `screens/ScannerScreen.tsx` to pass an `onBarcodeDetected` callback to `CameraViewfinder` that logs the raw barcode value (e.g., `console.log`). This provides a verification path to confirm end-to-end detection on a physical device. Deliverable: updated `ScannerScreen.tsx` with a temporary logging callback demonstrating that barcode values flow from the camera code scanner to the screen.

## Exit Criteria

1. The `enableCodeScanner: true` option is set in `app.json` under the `react-native-vision-camera` plugin config, bundling the MLKit barcode model with the app
2. The `useCodeScanner` hook from `react-native-vision-camera` is configured on the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcodes from the live camera feed
3. `npx expo prebuild` completes without errors (no new packages or plugins are required beyond the config flag change)
4. Detected barcode raw string values are surfaced via the `onBarcodeDetected` callback prop on `CameraViewfinder`
5. Pointing the camera at an ISBN barcode on a physical device produces the decoded barcode value in the callback
6. Non-targeted barcode formats are not reported by the code scanner

## Dependencies

- **Milestone 1 complete**: Expo project with custom dev client, `react-native-vision-camera` v4.7.3 rendering a live camera viewfinder via the `CameraViewfinder` component (`components/CameraViewfinder.tsx`), camera permission handling via `useCameraPermissionFlow` hook (`hooks/useCameraPermissionFlow.ts`), and bottom tab navigation shell with `TabNavigator` (`navigation/TabNavigator.tsx`)
- **Physical device**: Code scanner barcode detection requires a physical device — does not work in the iOS simulator

## Artifacts

- `app.json` — updated with `enableCodeScanner: true` in the `react-native-vision-camera` plugin config entry
- `components/CameraViewfinder.tsx` — updated with `useCodeScanner` hook, `codeScanner` prop on `<Camera>`, and `onBarcodeDetected` callback prop
- `screens/ScannerScreen.tsx` — updated with temporary barcode logging callback