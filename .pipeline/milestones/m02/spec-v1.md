# Milestone 2: Scanning & Feedback

## Goal

Detect and decode ISBN barcodes from the camera feed using MLKit, validate them, and provide immediate user feedback via toasts, haptics, and sound. After this milestone, the app can continuously scan books and display each ISBN with sensory feedback.

## Scope

This milestone adds barcode detection, ISBN validation with deduplication, and multi-channel scan feedback to the existing camera viewfinder. Specifically:

- Install and configure the vision-camera-code-scanner MLKit plugin for EAN-13 and UPC-A barcode formats
- Set up a frame processor to detect barcodes from the live camera feed
- Validate scanned values as ISBN-13 or ISBN-10 using checksum verification
- Normalize ISBN-10 values to ISBN-13
- Implement in-session deduplication with a configurable cooldown window to prevent repeated scans of the same barcode
- Display a toast notification with the scanned ISBN on each successful scan
- Trigger haptic feedback via expo-haptics on each successful scan
- Play a short scan confirmation sound via expo-av on each successful scan
- Show a session scan counter badge overlaid on the camera view
- All feedback channels (haptic, sound, duplicate warning) are independently toggleable, reading from a settings context with defaults set to on
- Camera remains open after each scan (batch mode)

## Phases

1. **Barcode Detection** — Install and configure vision-camera-code-scanner (MLKit plugin), set up a frame processor to detect EAN-13 and UPC-A barcode formats, and extract the raw barcode value from detection results.

2. **ISBN Validation & Deduplication** — Validate scanned values as ISBN-13 or ISBN-10 via checksum verification, normalize ISBN-10 to ISBN-13, and implement in-session deduplication to prevent repeated scans of the same book within a configurable cooldown window.

3. **Scan Feedback** — Display a toast notification with the scanned ISBN on each successful scan, trigger haptic feedback (expo-haptics), play a short scan confirmation sound (expo-av), and show a session scan counter badge overlaid on the camera view. All feedback channels are independently toggleable (reads from a settings context, defaults to on).

## Exit Criteria

1. Pointing the camera at an ISBN barcode detects and decodes the value within 1 second
2. Invalid barcodes (non-ISBN) are silently ignored
3. The same physical barcode is not re-scanned within the cooldown window
4. Each valid scan triggers a toast, haptic pulse, and sound simultaneously
5. Session counter increments on each unique scan and displays on the scanner screen
6. Scanning continues without leaving the camera view (batch mode)

## Dependencies

- **Milestone 1 complete** — Expo project with custom dev client, react-native-vision-camera rendering a live camera viewfinder, camera permission handling, and bottom tab navigation shell must all be in place
- **Physical device** — Barcode scanning via the camera frame processor requires a physical device (not a simulator)
- **External packages** — vision-camera-code-scanner (MLKit plugin), expo-haptics, expo-av