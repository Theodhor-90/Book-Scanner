## Phase: Barcode Detection

### Goal

Install and configure the vision-camera-code-scanner MLKit plugin, add a frame processor to the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcode formats, and extract the raw barcode value from detection results. This phase bridges the live camera feed (built in Milestone 1) to barcode data extraction, enabling downstream phases to validate and act on scanned values.

### Deliverables

- vision-camera-code-scanner package installed and configured as an Expo config plugin
- Frame processor registered on the existing `CameraViewfinder` component that runs MLKit barcode detection on each frame
- Detection limited to EAN-13 and UPC-A barcode formats
- Raw barcode string value extracted from detection results and surfaced via a callback (e.g., `onBarcodeDetected`)
- Frame processor compatible with react-native-vision-camera v4 and the existing Expo custom dev client setup

### Technical Decisions & Constraints

- Must use vision-camera-code-scanner (Google MLKit barcode detection) — not another barcode library
- Must integrate with the existing react-native-vision-camera v4 setup from Milestone 1
- Must work within the Expo custom dev client (not bare React Native)
- Only EAN-13 and UPC-A formats are targeted — other barcode types are not needed
- The frame processor must not degrade camera preview performance (MLKit runs on-device)

### Dependencies

- **Milestone 1 complete**: Expo project with custom dev client, react-native-vision-camera v4 rendering a live camera viewfinder via `CameraViewfinder` component, camera permission handling via `useCameraPermissionFlow` hook, and bottom tab navigation shell with `TabNavigator`
- **Physical device required**: Frame processor barcode scanning does not work in the iOS simulator