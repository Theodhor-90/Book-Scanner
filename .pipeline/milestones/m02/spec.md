## Milestone 2: Scanning & Feedback

### Goal

Detect and decode ISBN barcodes from the camera feed using MLKit, validate them, and provide immediate user feedback via toasts, haptics, and sound. After this milestone, the app can continuously scan books and display each ISBN with sensory feedback.

### Technical Context

- **Barcode detection:** vision-camera-code-scanner (MLKit plugin) for EAN-13 and UPC-A formats
- **Feedback libraries:** expo-haptics (haptic pulse), expo-av (scan confirmation sound)
- **Batch mode:** Camera stays open after each scan; user does not leave the viewfinder
- **Settings dependency:** Feedback channels (haptic, sound, duplicate warning) are independently toggleable and default to on. Settings persistence is implemented in Milestone 4, but the scanner must already read from a settings context/defaults.

### Phases

1. **Barcode Detection** — Install and configure vision-camera-code-scanner (MLKit plugin), set up frame processor to detect EAN-13 and UPC-A barcode formats, extract raw barcode value from detection results.
2. **ISBN Validation & Deduplication** — Validate scanned values as ISBN-13 or ISBN-10 (checksum verification), normalize ISBN-10 to ISBN-13, implement in-session deduplication to prevent repeated scans of the same book within a configurable cooldown window.
3. **Scan Feedback** — Display toast notification with the scanned ISBN on each successful scan, trigger haptic feedback (expo-haptics), play a short scan confirmation sound (expo-av), show a session scan counter badge overlaid on the camera view. All feedback channels independently toggleable (reads from settings, defaults to on).

### Exit Criteria

1. Pointing the camera at an ISBN barcode detects and decodes the value within 1 second
2. Invalid barcodes (non-ISBN) are silently ignored
3. The same physical barcode is not re-scanned within the cooldown window
4. Each valid scan triggers a toast, haptic pulse, and sound simultaneously
5. Session counter increments on each unique scan and displays on the scanner screen
6. Scanning continues without leaving the camera view (batch mode)