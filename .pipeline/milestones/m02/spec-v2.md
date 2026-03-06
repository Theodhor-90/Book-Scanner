Now I have full context. Let me produce the revised specification.

# Milestone 2: Scanning & Feedback

## Goal

Detect and decode ISBN barcodes from the camera feed using MLKit, validate them, and provide immediate user feedback via toasts, haptics, and sound. After this milestone, the app can continuously scan books and display each ISBN with sensory feedback.

## Scope

This milestone adds barcode detection, ISBN validation with deduplication, and multi-channel scan feedback to the existing camera viewfinder built in Milestone 1. Specifically:

- Install and configure the vision-camera-code-scanner MLKit plugin for EAN-13 and UPC-A barcode formats
- Set up a frame processor on the existing `CameraViewfinder` component to detect barcodes from the live camera feed
- Validate scanned values as ISBN-13 or ISBN-10 using checksum verification
- Normalize ISBN-10 values to ISBN-13
- Implement in-session deduplication with a cooldown window of 3 seconds, defined as a code-level constant (not user-configurable — the Settings screen in M4 does not include a cooldown setting)
- Display a toast notification with the scanned ISBN on each successful scan
- Trigger haptic feedback via expo-haptics on each successful scan
- Play a bundled scan confirmation sound via expo-av on each successful scan
- Show a session scan counter badge overlaid on the camera view
- Camera remains open after each scan (batch mode)

**Settings approach for this milestone:** All feedback toggles (haptic, sound, duplicate warning) are hardcoded to `true` inline in the feedback code. There is no settings context, provider, or persistence layer in this milestone. In Milestone 4, a settings context/hook will be created and the hardcoded defaults will be replaced with context reads. Phase implementers must not build any settings infrastructure — just use `const hapticEnabled = true; const soundEnabled = true; const duplicateWarningEnabled = true;` constants directly in the scan feedback code.

## Phases

1. **Barcode Detection** — Install and configure vision-camera-code-scanner (MLKit plugin), add a frame processor to the existing `CameraViewfinder` component to detect EAN-13 and UPC-A barcode formats, and extract the raw barcode value from detection results. The frame processor must be compatible with the existing `react-native-vision-camera` v4 setup and Expo custom dev client.

2. **ISBN Validation & Deduplication** — Validate scanned values as ISBN-13 or ISBN-10 via checksum verification, normalize ISBN-10 to ISBN-13, and implement in-session deduplication to prevent repeated scans of the same book within a 3-second cooldown window (defined as a constant `SCAN_COOLDOWN_MS = 3000`). Non-ISBN barcodes (e.g., product UPCs that fail ISBN checksum) are silently discarded. The deduplication tracks scanned ISBNs in an in-memory Map keyed by ISBN with a last-scanned timestamp; the same ISBN is re-scannable after the cooldown expires.

3. **Scan Feedback** — On each successful, non-duplicate scan: display a toast notification showing the scanned ISBN, trigger a haptic pulse, play a scan confirmation sound, and increment the session scan counter. Specific requirements:
   - **Toast:** Use `react-native-toast-message` library. Show toasts at the bottom of the screen (above the tab bar) for 2 seconds. During rapid batch scanning, each new toast replaces the previous one (no stacking).
   - **Haptic:** Use `expo-haptics` with `Haptics.notificationAsync(NotificationFeedbackType.Success)`.
   - **Sound:** Use `expo-av` to play a bundled sound asset at `assets/sounds/scan-beep.mp3` (MP3 format, included in the project). The sound file must be added to the project assets in this phase.
   - **Session counter badge:** Displayed in the top-right corner of the camera viewfinder. Shows the count of unique ISBNs scanned in the current session. A "session" is the lifetime of the Scanner screen's mount — the counter resets when the component unmounts (e.g., app process killed). Navigating to other tabs and back does not reset the counter (the tab navigator keeps the screen mounted).
   - **Feedback toggles:** All three feedback channels (haptic, sound, duplicate warning) use hardcoded `true` constants inline. No settings context or provider is created in this milestone.

## Exit Criteria

1. Pointing the camera at an ISBN barcode detects and decodes the value within 1 second
2. Invalid barcodes (non-ISBN EAN-13/UPC-A values that fail checksum) are silently ignored
3. The same physical barcode is not re-scanned within the 3-second cooldown window; it becomes re-scannable after the cooldown expires
4. Each valid scan triggers a toast (bottom-positioned, 2 seconds, replacing previous), haptic pulse, and sound simultaneously
5. Session counter increments on each unique scan and displays as a badge in the top-right corner of the scanner screen
6. Scanning continues without leaving the camera view (batch mode)

## Dependencies

- **Milestone 1 complete** — Expo project with custom dev client, react-native-vision-camera v4 rendering a live camera viewfinder via `CameraViewfinder` component, camera permission handling via `useCameraPermissionFlow` hook, and bottom tab navigation shell with `TabNavigator` must all be in place
- **Physical device** — Barcode scanning via the camera frame processor requires a physical device (not a simulator)
- **New packages** — vision-camera-code-scanner (MLKit barcode detection plugin), expo-haptics, expo-av, react-native-toast-message
- **New assets** — `assets/sounds/scan-beep.mp3` — a short beep sound file bundled with the app
- **Settings (deferred to M4)** — Feedback toggles are hardcoded to `true` in this milestone. No settings context, provider, or persistence layer is built here. Milestone 4, Phase 1 will introduce the settings context/hook and wire it to the feedback code.