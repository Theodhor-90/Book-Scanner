# Task: Implement scan feedback logic

## Objective

Create the scan feedback mechanism that fires on each successful non-duplicate ISBN scan, providing three simultaneous feedback channels: haptic pulse, scan confirmation sound, and toast notification. Wire the `<Toast />` component into the scanner screen's render tree.

## Deliverables

- Haptic feedback triggers via `expo-haptics` on each valid, non-duplicate scan
- Scan confirmation sound plays via `expo-av` using the preloaded `assets/sounds/scan-beep.mp3` asset
- Toast notification displays at the bottom of the screen (above the tab bar) showing the scanned ISBN for 2 seconds
- Each new toast replaces the previous one (no stacking) during rapid batch scanning
- All three feedback channels are gated behind hardcoded `true` constants
- `<Toast />` component from `react-native-toast-message` is rendered in the scanner screen

## Files to Create or Modify

- **`screens/ScannerScreen.tsx`** — modify to integrate toast rendering (`<Toast />` component), haptic/sound triggers on scan callback, and hardcoded feedback toggle constants
- Possibly a new utility/hook file for feedback logic (e.g., `hooks/useScanFeedback.ts`) if separation is warranted, but keep it minimal

## Implementation Details

- **Haptic:** Call `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)` from `expo-haptics` on each valid scan
- **Sound:** Use `expo-av` `Audio.Sound.createAsync()` to preload the sound asset on component mount. On each scan, call `sound.replayAsync()` for low-latency repeated playback. Handle the case where the sound is still playing (replay should restart it)
- **Toast:** Use `Toast.show({ type: 'success', text1: 'ISBN Scanned', text2: isbn, position: 'bottom', visibilityTime: 2000 })`. The replace-not-stack behavior is the default for `react-native-toast-message` (calling `Toast.show()` replaces any visible toast)
- **Feedback toggle constants:** Define inline in the feedback code:
  ```
  const hapticEnabled = true;
  const soundEnabled = true;
  const duplicateWarningEnabled = true;
  ```
  Gate each feedback channel behind its respective constant. Do NOT create a settings context, provider, or AsyncStorage layer — that belongs to Milestone 4.
- **Integration point:** The `useIsbnScanner` hook from Phase 2 provides validated, deduplicated ISBN-13 values via a callback. The feedback logic should fire within or right after this callback
- Batch mode must be preserved — scanning continues without leaving the camera view

## Dependencies

- **Task t01** must be complete — `expo-haptics`, `expo-av`, `react-native-toast-message` must be installed and `assets/sounds/scan-beep.mp3` must be present
- Phase 1 and Phase 2 hooks (`useCodeScanner`, `useIsbnScanner`) must be operational

## Verification Criteria

1. Scanning a valid ISBN barcode triggers a haptic pulse, plays the scan-beep sound, and shows a bottom-positioned toast with the ISBN
2. Rapid scanning replaces toasts (no stacking/overlapping)
3. Toast displays for 2 seconds before auto-dismissing
4. Sound plays without noticeable latency (preloaded)
5. All feedback is gated behind hardcoded `true` constants (no settings infrastructure)
6. Camera view remains active during and after feedback (batch mode preserved)
7. `npx expo prebuild` still completes without errors