Now I have full context. Here is the phase specification:

# Phase 1: Barcode Detection

## Goal

Install and configure the vision-camera-code-scanner MLKit plugin, add a frame processor to the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcode formats, and extract the raw barcode string value from detection results via a callback, bridging the live camera feed from Milestone 1 to barcode data extraction for downstream phases.

## Design Decisions

1. **Plugin choice: vision-camera-code-scanner** — The milestone spec mandates Google MLKit barcode detection via the vision-camera-code-scanner package. This runs on-device with no network dependency and integrates directly with the react-native-vision-camera v4 frame processor API already in use.

2. **Frame processor on existing `CameraViewfinder`** — The barcode detection frame processor will be added to the existing `Camera` component in `components/CameraViewfinder.tsx` rather than creating a new component. The component currently renders a plain `<Camera>` with `device` and `isActive` props; the frame processor will be added as an additional prop on this same `<Camera>` element.

3. **Callback-based API via `onBarcodeDetected` prop** — `CameraViewfinder` will accept a new optional `onBarcodeDetected` callback prop. When the frame processor detects a barcode, it invokes this callback with the raw barcode string value. This keeps detection decoupled from validation (Phase 2) and feedback (Phase 3).

4. **Detection limited to EAN-13 and UPC-A** — The MLKit scanner configuration will restrict barcode types to only `BarcodeFormat.EAN_13` and `BarcodeFormat.UPC_A`, matching the ISBN barcode formats specified in the milestone. All other barcode types are ignored at the detection level.

5. **Expo config plugin registration** — vision-camera-code-scanner requires an Expo config plugin entry to set up native MLKit dependencies. This will be added to `app.json` (or `app.config.ts` if present) alongside the existing react-native-vision-camera plugin.

## Tasks

1. **Install vision-camera-code-scanner and configure Expo plugin** — Install the vision-camera-code-scanner package. Register it as an Expo config plugin in `app.json`. Verify that `npx expo prebuild` still succeeds with the new plugin and that the existing camera functionality is not broken. Deliverable: updated `package.json` with the new dependency, updated `app.json` with the plugin entry, clean prebuild.

2. **Add frame processor to `CameraViewfinder`** — Import the barcode scanner hook/frame processor from vision-camera-code-scanner. Configure it to detect only EAN-13 and UPC-A formats. Attach the frame processor to the existing `<Camera>` element in `components/CameraViewfinder.tsx`. Add an optional `onBarcodeDetected?: (barcodeValue: string) => void` prop to `CameraViewfinder`. When a barcode is detected, invoke the callback with the raw barcode string. Deliverable: updated `CameraViewfinder.tsx` with frame processor and `onBarcodeDetected` callback prop.

3. **Wire `ScannerScreen` to log detected barcodes** — Update `screens/ScannerScreen.tsx` to pass an `onBarcodeDetected` callback to `CameraViewfinder` that logs the raw barcode value (e.g., `console.log`). This provides a verification path to confirm end-to-end detection on a physical device. Deliverable: updated `ScannerScreen.tsx` with a temporary logging callback demonstrating that barcode values flow from the camera frame processor to the screen.

## Exit Criteria

1. vision-camera-code-scanner is installed and registered as an Expo config plugin; `npx expo prebuild` completes without errors
2. The frame processor runs on the existing `CameraViewfinder` component and detects EAN-13 and UPC-A barcodes from the live camera feed
3. Detected barcode raw string values are surfaced via the `onBarcodeDetected` callback prop on `CameraViewfinder`
4. Pointing the camera at an ISBN barcode on a physical device produces the decoded barcode value in the callback
5. Non-targeted barcode formats are not reported by the frame processor

## Dependencies

- **Milestone 1 complete**: Expo project with custom dev client, `react-native-vision-camera` v4 rendering a live camera viewfinder via the `CameraViewfinder` component (`components/CameraViewfinder.tsx`), camera permission handling via `useCameraPermissionFlow` hook (`hooks/useCameraPermissionFlow.ts`), and bottom tab navigation shell with `TabNavigator` (`navigation/TabNavigator.tsx`)
- **Physical device**: Frame processor barcode scanning requires a physical device — does not work in the iOS simulator

## Artifacts

- `package.json` — updated with `vision-camera-code-scanner` dependency
- `app.json` — updated with vision-camera-code-scanner Expo config plugin entry
- `components/CameraViewfinder.tsx` — updated with frame processor and `onBarcodeDetected` callback prop
- `screens/ScannerScreen.tsx` — updated with temporary barcode logging callback