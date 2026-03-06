# Book Scanner — Master Plan

## Vision

A focused mobile app that scans ISBN barcodes from physical books. V1 is a standalone scanner with batch mode and local history. Future versions will integrate with the Book-Tracker sibling project to feed scanned ISBNs directly into a reading library.

## Technical Stack

- **Framework:** React Native + Expo (dev client / custom development build)
- **Scanner:** react-native-vision-camera + Google MLKit barcode detection
- **Storage:** AsyncStorage (scan history persistence)
- **Theming:** System light/dark mode via React Native Appearance API

## App Structure

Three screens:

1. **Scanner** — Full-screen camera viewfinder. Batch mode: stays in camera after each scan. Toast notification shows each scanned ISBN. Counter badge shows total scans in the current session.
2. **History** — Scrollable list of all previously scanned ISBNs with timestamps. Supports delete individual entries and clear all.
3. **Settings** — Toggle haptic feedback on scan, toggle scan sound, toggle duplicate ISBN warning.

---

## Milestone 1: Foundation

### Goal

Set up the Expo project with a custom dev client, integrate react-native-vision-camera, and render a working camera viewfinder. After this milestone, the app launches and displays a live camera feed with proper permission handling.

### Phases

1. **Project Scaffolding** — Initialize Expo project with TypeScript template, configure for dev client builds (expo-dev-client), set up ESLint, configure app.json/app.config.ts with bundle identifiers and permissions declarations.
2. **Camera Integration** — Install and configure react-native-vision-camera with Expo config plugin, implement camera permission request flow (prompt + denial fallback UI), render full-screen camera viewfinder component.
3. **Navigation Shell** — Install React Navigation (bottom tabs), create the three-screen skeleton (Scanner, History, Settings) with placeholder content on History and Settings, wire up tab navigation.

### Exit Criteria

1. `npx expo prebuild` generates native projects without errors
2. App builds and runs on a physical device via dev client
3. Camera permission is requested on first launch with a clear rationale message
4. Camera viewfinder renders full-screen on the Scanner tab
5. Denied camera permission shows a fallback UI directing the user to settings
6. Bottom tab navigation switches between Scanner, History (placeholder), and Settings (placeholder)

---

## Milestone 2: Scanning & Feedback

### Goal

Detect and decode ISBN barcodes from the camera feed using MLKit, validate them, and provide immediate user feedback via toasts, haptics, and sound. After this milestone, the app can continuously scan books and display each ISBN with sensory feedback.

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

---

## Milestone 3: Persistence & History

### Goal

Persist every scanned ISBN to AsyncStorage and display a browsable history. After this milestone, scanned books survive app restarts and can be reviewed or removed.

### Phases

1. **Storage Layer** — Define the scan record data shape (ISBN, timestamp, id), implement AsyncStorage read/write/delete operations with a simple repository pattern, handle storage errors gracefully.
2. **History Screen** — Replace the History placeholder with a FlatList of scan records sorted by most recent first, display ISBN and formatted timestamp for each entry, implement swipe-to-delete for individual records, add a "Clear All" action with confirmation dialog.
3. **Scanner-Storage Integration** — Wire the scanner's onScan callback to persist each new scan record, update the duplicate warning to check against full history (not just the current session) when the duplicate warning setting is enabled, show a visual indicator on duplicate scans.

### Exit Criteria

1. Scanned ISBNs persist across app restarts
2. History screen displays all scans in reverse chronological order
3. Swiping a history entry deletes it from storage and the list
4. "Clear All" prompts for confirmation before deleting all records
5. Duplicate ISBN warning (when enabled in settings) checks against full scan history
6. Empty history state shows an appropriate message

---

## Milestone 4: Settings & Theming

### Goal

Implement the settings screen with user preference toggles and add system-aware light/dark theming throughout the app. After this milestone, the app is feature-complete for v1 with a polished, theme-consistent UI.

### Phases

1. **Settings Screen** — Replace the Settings placeholder with grouped toggle controls: haptic feedback (on/off), scan sound (on/off), duplicate ISBN warning (on/off). Persist all preferences to AsyncStorage. Provide a context/hook so other screens can read current settings.
2. **Theming** — Implement a theme system that follows the device's light/dark mode setting (Appearance API), define color tokens for both themes (background, surface, text, accent, etc.), apply theme tokens to all screens — scanner overlay elements, history list, settings controls, and tab bar.
3. **UI Polish** — Style the tab bar icons and labels, add a minimal app icon and splash screen, ensure consistent spacing/typography across all three screens, handle edge cases (very long ISBN lists, rapid scanning, app backgrounding during scan).

### Exit Criteria

1. All three setting toggles work and persist across app restarts
2. Disabling haptic/sound/duplicate-warning is immediately reflected in scanner behavior
3. App correctly switches between light and dark themes when the device setting changes
4. All screens use theme tokens — no hardcoded colors
5. Tab bar has appropriate icons and active/inactive states
6. Splash screen displays on app launch
7. App handles backgrounding and foregrounding without camera errors
