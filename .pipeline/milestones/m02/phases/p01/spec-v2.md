Now I have the full picture. In `react-native-vision-camera` v4, the `Camera` component has a built-in `codeScanner` prop that accepts a `CodeScanner` object (created inline or via config). The separate `vision-camera-code-scanner` package was for v2/v3 and is effectively obsoleted by v4's built-in API. However, the milestone spec explicitly mandates using `vision-camera-code-scanner`. I need to reconcile this carefully — the feedback asks me to specify the exact API. Let me check what the milestone spec says and what the master plan says to decide correctly.

The milestone spec says: "Install and configure the vision-camera-code-scanner MLKit plugin". But react-native-vision-camera v4 has a built-in `codeScanner` prop that uses MLKit under the hood. The separate `vision-camera-code-scanner` package is a community package for v2/v3. For v4, the correct approach is to use the built-in `codeScanner` prop.

However, the milestone spec is locked. But the phase spec should correctly interpret the intent (MLKit barcode detection) with the correct technical approach for v4. Since the milestone spec's intent is "MLKit barcode detection" and we're on v4, the phase spec should clarify that v4's built-in `CodeScanner` API fulfills this requirement without a separate package.

Now I'll write the revised spec addressing both feedback issues:

1. **Format issue**: Remove the leaked preamble line
2. **Ambiguity issue**: Specify the exact API — use `react-native-vision-camera` v4's built-in `CodeScanner` API (via the `codeScanner` prop on `<Camera>`) rather than the separate `vision-camera-code-scanner` package, which is incompatible with v4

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

6. **No Expo config plugin changes needed** — The `react-native-vision-camera` plugin is already registered in `app.json`. Since the built-in `CodeScanner` API is part of the same package, no additional Expo config plugin entry is required.

## Tasks

1. **Add `useCodeScanner` hook and `codeScanner` prop to `CameraViewfinder`** — Import `useCodeScanner` from `react-native-vision-camera`. Call `useCodeScanner` with `codeTypes: ['ean-13', 'upc-a']` and an `onCodeScanned` callback. Pass the returned `CodeScanner` object to the existing `<Camera>` element via its `codeScanner` prop. Add an optional `onBarcodeDetected?: (barcodeValue: string) => void` prop to the `CameraViewfinder` component's props interface. In the `onCodeScanned` callback, extract `codes[0].value` and invoke `onBarcodeDetected` with that string. Verify that `npx expo prebuild` still succeeds and that the existing camera functionality is not broken. Deliverable: updated `CameraViewfinder.tsx` with `useCodeScanner` integration and `onBarcodeDetected` callback prop.

2. **Wire `ScannerScreen` to log detected barcodes** — Update `screens/ScannerScreen.tsx` to pass an `onBarcodeDetected` callback to `CameraViewfinder` that logs the raw barcode value (e.g., `console.log`). This provides a verification path to confirm end-to-end detection on a physical device. Deliverable: updated `ScannerScreen.tsx` with a temporary logging callback demonstrating that barcode values flow from the camera code scanner to the screen.

## Exit Criteria

1. The `useCodeScanner` hook from `react-native-vision-camera` is configured on the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcodes from the live camera feed
2. `npx expo prebuild` completes without errors (no new packages or plugins are required)
3. Detected barcode raw string values are surfaced via the `onBarcodeDetected` callback prop on `CameraViewfinder`
4. Pointing the camera at an ISBN barcode on a physical device produces the decoded barcode value in the callback
5. Non-targeted barcode formats are not reported by the code scanner

## Dependencies

- **Milestone 1 complete**: Expo project with custom dev client, `react-native-vision-camera` v4.7.3 rendering a live camera viewfinder via the `CameraViewfinder` component (`components/CameraViewfinder.tsx`), camera permission handling via `useCameraPermissionFlow` hook (`hooks/useCameraPermissionFlow.ts`), and bottom tab navigation shell with `TabNavigator` (`navigation/TabNavigator.tsx`)
- **Physical device**: Code scanner barcode detection requires a physical device — does not work in the iOS simulator

## Artifacts

- `components/CameraViewfinder.tsx` — updated with `useCodeScanner` hook, `codeScanner` prop on `<Camera>`, and `onBarcodeDetected` callback prop
- `screens/ScannerScreen.tsx` — updated with temporary barcode logging callback