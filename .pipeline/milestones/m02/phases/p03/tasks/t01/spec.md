# Task: Install packages and add sound asset

## Objective

Install the three new npm packages required for scan feedback and add the bundled scan confirmation sound file to the project assets. Verify the Expo dev client prebuild still completes without errors after these additions.

## Deliverables

- `expo-haptics` installed and listed in `package.json` dependencies
- `expo-av` installed and listed in `package.json` dependencies
- `react-native-toast-message` installed and listed in `package.json` dependencies
- `assets/sounds/scan-beep.mp3` — a short beep/chirp MP3 sound file added to the project (suitable for a barcode scan confirmation, ~0.1–0.5 seconds)
- `npx expo prebuild` completes without errors after all additions

## Files to Create or Modify

- **`package.json`** — add `expo-haptics`, `expo-av`, and `react-native-toast-message` as dependencies
- **`assets/sounds/scan-beep.mp3`** — new file; a short scan confirmation beep sound in MP3 format

## Implementation Details

- Use `npx expo install expo-haptics expo-av` to install the Expo-managed packages (ensures compatible versions)
- Use `npx expo install react-native-toast-message` or `npm install react-native-toast-message` for the toast library
- The sound file (`scan-beep.mp3`) must be a valid MP3 file bundled in `assets/sounds/`. It will be loaded via `expo-av`'s `Audio.Sound.createAsync(require('../../assets/sounds/scan-beep.mp3'))` pattern in a later task
- Expo config plugins for `expo-haptics` and `expo-av` should be automatically handled; verify no manual plugin configuration is needed in `app.json` or `app.config.ts`

## Dependencies

- **Phase 1 (Barcode Detection)** and **Phase 2 (ISBN Validation & Deduplication)** must be complete — the camera frame processor, barcode detection, ISBN validation, and deduplication hooks are already operational
- No dependencies on other tasks within this phase — this is the first task

## Verification Criteria

1. `expo-haptics`, `expo-av`, and `react-native-toast-message` appear in `package.json` dependencies
2. `node_modules` contains all three packages after install
3. `assets/sounds/scan-beep.mp3` exists and is a valid MP3 file
4. `npx expo prebuild` completes without errors
5. No existing tests are broken by the new dependencies