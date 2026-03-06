# Phase 3: Scan Feedback

## Goal

Deliver immediate, multi-channel feedback on each successful non-duplicate ISBN scan by displaying a toast notification with the scanned ISBN, triggering a haptic pulse, playing a scan confirmation sound, and showing a session scan counter badge overlaid on the camera viewfinder. All feedback channels use hardcoded `true` constants — no settings infrastructure is created in this milestone.

## Design Decisions

- **Toast library:** `react-native-toast-message` is used for toast notifications. Toasts are positioned at the bottom of the screen (above the tab bar), display for 2 seconds, and each new toast replaces the previous one rather than stacking. This avoids visual clutter during rapid batch scanning.
- **Haptic feedback:** `expo-haptics` with `Haptics.notificationAsync(NotificationFeedbackType.Success)` is used for a single success-type haptic pulse per scan. This provides a distinct, non-intrusive tactile confirmation.
- **Scan sound:** `expo-av` is used to play a bundled MP3 asset at `assets/sounds/scan-beep.mp3`. The sound file must be added to the project as part of this phase. The Audio object should be preloaded to avoid playback latency during rapid scanning.
- **Session counter lifetime:** The session counter tracks unique ISBNs scanned during the Scanner screen's mount lifecycle. It resets when the component unmounts (e.g., app process killed) but persists across tab switches because the tab navigator keeps the screen mounted.
- **Feedback toggle constants:** All three feedback channels (haptic, sound, duplicate warning) use inline hardcoded `true` constants (`const hapticEnabled = true;` etc.) directly in the feedback code. No settings context, provider, or AsyncStorage layer is introduced — that infrastructure belongs to Milestone 4, Phase 1.

## Tasks

1. **Install packages and add sound asset** — Install `expo-haptics`, `expo-av`, and `react-native-toast-message`. Add the `assets/sounds/scan-beep.mp3` sound file to the project. Verify the Expo dev client prebuild still completes without errors after adding these dependencies.

2. **Implement scan feedback logic** — Create the scan feedback mechanism that fires on each successful non-duplicate ISBN scan. This includes: triggering a haptic pulse via `expo-haptics`, playing the bundled scan-beep sound via `expo-av` (with preloaded Audio object for low-latency playback), and displaying a bottom-positioned toast via `react-native-toast-message` showing the scanned ISBN for 2 seconds with replace-not-stack behavior. All three channels are gated behind hardcoded `true` constants. Wire the `<Toast />` component into the scanner screen's render tree.

3. **Add session scan counter badge** — Display a badge in the top-right corner of the camera viewfinder showing the count of unique ISBNs scanned in the current session. The counter increments on each unique scan and resets when the Scanner screen component unmounts. Wire the counter state into the existing `ScannerScreen` and overlay it on the `CameraViewfinder`.

4. **Write tests for scan feedback** — Add tests covering: session counter increments on unique scans, session counter does not increment on duplicate/cooldown scans, feedback functions are invoked on each valid scan, and toast/haptic/sound calls respect their hardcoded toggle constants.

## Exit Criteria

1. Each valid, non-duplicate scan triggers a toast (bottom-positioned, 2-second duration, replacing previous), haptic pulse, and sound simultaneously
2. Session counter increments on each unique scan and displays as a badge in the top-right corner of the scanner screen
3. Scanning continues without leaving the camera view (batch mode preserved)
4. All three feedback channels (haptic, sound, duplicate warning) use hardcoded `true` constants with no settings context or provider
5. The bundled sound asset `assets/sounds/scan-beep.mp3` is present in the project and plays on scan
6. `npx expo prebuild` completes without errors after new dependencies are added
7. All new tests pass

## Dependencies

- **Phase 1 (Barcode Detection):** The camera frame processor and barcode detection via `CameraViewfinder` component and `useCodeScanner` hook must be operational
- **Phase 2 (ISBN Validation & Deduplication):** The `useIsbnScanner` hook providing validated, deduplicated ISBN-13 values via its `processBarcode`/`onIsbnScanned` callback must be in place
- **New packages:** `expo-haptics`, `expo-av`, `react-native-toast-message`
- **New asset:** `assets/sounds/scan-beep.mp3` — a short beep sound file bundled with the app

## Artifacts

- `assets/sounds/scan-beep.mp3` — bundled scan confirmation sound file
- `screens/ScannerScreen.tsx` — modified to integrate toast rendering, haptic/sound triggers, and session counter badge
- `components/ScanCounterBadge.tsx` — session scan counter badge component overlaid on the camera viewfinder (or integrated directly into `ScannerScreen`)
- `__tests__/scanFeedback.test.ts` — tests for scan feedback behavior and session counter logic
- `package.json` — updated with `expo-haptics`, `expo-av`, and `react-native-toast-message` dependencies