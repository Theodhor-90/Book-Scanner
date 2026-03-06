## Phase: Scan Feedback

### Goal

Provide immediate, multi-channel feedback on each successful non-duplicate scan: display a toast notification with the scanned ISBN, trigger a haptic pulse, play a scan confirmation sound, and show a session scan counter badge on the camera view. This phase completes the scanning experience by making each scan feel responsive and informative.

### Deliverables

- **Toast notification**: Uses `react-native-toast-message` library. Shown at the bottom of the screen (above the tab bar) for 2 seconds. During rapid batch scanning, each new toast replaces the previous one (no stacking).
- **Haptic feedback**: Uses `expo-haptics` with `Haptics.notificationAsync(NotificationFeedbackType.Success)` on each valid scan.
- **Scan sound**: Uses `expo-av` to play a bundled sound asset at `assets/sounds/scan-beep.mp3`. The MP3 sound file must be added to the project assets in this phase.
- **Session counter badge**: Displayed in the top-right corner of the camera viewfinder. Shows the count of unique ISBNs scanned in the current session. A "session" is the lifetime of the Scanner screen's mount — the counter resets when the component unmounts (e.g., app process killed). Navigating to other tabs and back does NOT reset the counter (tab navigator keeps the screen mounted).
- **Feedback toggles**: All three feedback channels (haptic, sound, duplicate warning) use hardcoded `true` constants inline (`const hapticEnabled = true; const soundEnabled = true; const duplicateWarningEnabled = true;`). No settings context, provider, or persistence layer is created in this milestone — that is deferred to Milestone 4, Phase 1.
- Camera remains open after each scan (batch mode preserved from existing behavior).

### Technical Decisions & Constraints

- New packages required: `expo-haptics`, `expo-av`, `react-native-toast-message`
- New asset required: `assets/sounds/scan-beep.mp3` — a short beep sound bundled with the app
- Feedback toggles are hardcoded to `true` — implementers must NOT build settings infrastructure (no context, no provider, no AsyncStorage for settings)
- Toast positioning is bottom (above tab bar), duration 2 seconds, replace-not-stack behavior
- Session counter is tied to Scanner screen mount lifecycle, not app lifecycle or navigation events

### Dependencies

- **Phase 1 (Barcode Detection)**: Camera frame processor and barcode detection must be operational
- **Phase 2 (ISBN Validation & Deduplication)**: Only validated, non-duplicate ISBNs should trigger feedback