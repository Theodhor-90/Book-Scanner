## Phase Goal

Replace the current Settings placeholder with a fully functional settings screen backed by a `SettingsContext` provider and `useSettings` hook that reads and writes user preferences to AsyncStorage. The three toggles — haptic feedback (on/off), scan sound (on/off), and duplicate ISBN warning (on/off) — each default to on. The context/hook must be accessible to all screens so that scanner behavior (haptics, sound, duplicate checks) can read the current preference values in real time.

## Deliverables

- `SettingsContext` React context and `SettingsProvider` component that wraps the app
- `useSettings` hook returning current preference values and setter functions
- AsyncStorage persistence for all three preferences (haptic feedback, scan sound, duplicate ISBN warning)
- Settings screen UI with grouped toggle controls for each preference
- Defaults: all three toggles default to `true` (on)
- Settings values are loaded from AsyncStorage on app start and written on each toggle change

## Technical Decisions & Constraints

- Use AsyncStorage for preference persistence (same storage layer used by scan history in M03)
- Provide a React context/hook pattern so Scanner, History, and Settings screens can all consume settings
- Each toggle defaults to on; first-launch state must handle missing keys gracefully
- The scanner's haptic feedback (expo-haptics), scan sound (expo-av), and duplicate ISBN warning logic from Milestone 2 must consume these settings — this phase establishes the context, wiring happens via the existing feedback code reading from the hook

## Dependencies

- Milestone 3 complete (AsyncStorage scan repository, History screen, Scanner-Storage integration)
- Milestone 2 complete (scan feedback system with haptics, sound, toast, and duplicate detection)
- Milestone 1 complete (navigation shell with three-tab layout including Settings placeholder)