Now I have a thorough understanding of the codebase. Let me produce the task plan.

## 1. Deliverables

- **`package.json`** — modified to add `expo-haptics`, `expo-av`, and `react-native-toast-message` as dependencies
- **`assets/sounds/scan-beep.mp3`** — new file; a short (~0.1–0.5 second) scan confirmation beep sound in MP3 format

## 2. Dependencies

- **`expo-haptics`** — Expo-managed package for haptic feedback (installed via `npx expo install`)
- **`expo-av`** — Expo-managed package for audio playback (installed via `npx expo install`)
- **`react-native-toast-message`** — React Native toast notification library (installed via `npx expo install`)
- No manual Expo config plugin entries are needed — `expo-haptics` and `expo-av` are auto-linked by Expo and do not require entries in `app.json` `plugins`
- **Phases 1 & 2 complete** — the camera frame processor, barcode detection, ISBN validation, and deduplication hooks are already operational on this branch

## 3. Implementation Details

### `package.json`

After running the install commands, `package.json` `dependencies` will include three new entries:

- `"expo-haptics": "~<version>"` — Expo-compatible version selected by `npx expo install`
- `"expo-av": "~<version>"` — Expo-compatible version selected by `npx expo install`
- `"react-native-toast-message": "^<version>"` — latest compatible version

No other changes to `package.json`. No new `devDependencies` are added.

### `assets/sounds/scan-beep.mp3`

- A short, single-tone beep/chirp sound suitable for a barcode scan confirmation
- Duration: approximately 0.1–0.5 seconds
- Format: MP3
- Placed at `assets/sounds/scan-beep.mp3` (the `assets/sounds/` directory must be created since only the root `assets/` directory currently exists)
- This file will be loaded in a later task via `expo-av`'s `Audio.Sound.createAsync(require('../../assets/sounds/scan-beep.mp3'))` pattern
- A freely-licensed beep sound should be sourced (e.g., from freesound.org) or generated programmatically (e.g., using `ffmpeg` to synthesize a sine wave tone)

### `app.json`

No changes required. `expo-haptics` and `expo-av` do not need config plugin entries — they are auto-linked by Expo's module autolinking system. The existing `plugins` array with `react-native-vision-camera` remains as-is.

## 4. API Contracts

N/A — this task only installs packages and adds a static asset. No code APIs are created.

## 5. Test Plan

| Test | What it verifies |
|------|-----------------|
| `expo-haptics` in `package.json` dependencies | Package is listed as a dependency |
| `expo-av` in `package.json` dependencies | Package is listed as a dependency |
| `react-native-toast-message` in `package.json` dependencies | Package is listed as a dependency |
| `node_modules/expo-haptics` exists | Package installed correctly |
| `node_modules/expo-av` exists | Package installed correctly |
| `node_modules/react-native-toast-message` exists | Package installed correctly |
| `assets/sounds/scan-beep.mp3` exists and is non-empty | Sound file is present and valid |
| `npx expo prebuild` completes with exit code 0 | No native build configuration broken by new deps |
| `npx jest` passes all existing tests | No regressions from new dependencies |

No new test files are created for this task — verification is done via shell commands (see Section 7).

## 6. Implementation Order

1. Create the `assets/sounds/` directory
2. Generate or source the `scan-beep.mp3` file and place it at `assets/sounds/scan-beep.mp3`
3. Run `npx expo install expo-haptics expo-av` to install Expo-managed packages
4. Run `npx expo install react-native-toast-message` to install the toast library
5. Verify `package.json` lists all three new dependencies
6. Run `npx jest` to confirm no existing tests are broken
7. Run `npx expo prebuild` to confirm the Expo dev client prebuild completes without errors

## 7. Verification Commands

```bash
# Verify packages are in package.json
node -e "const p = require('./package.json'); const d = p.dependencies; console.log('expo-haptics:', !!d['expo-haptics']); console.log('expo-av:', !!d['expo-av']); console.log('react-native-toast-message:', !!d['react-native-toast-message']);"

# Verify packages are installed in node_modules
ls node_modules/expo-haptics/package.json node_modules/expo-av/package.json node_modules/react-native-toast-message/package.json

# Verify sound file exists and is non-empty
test -s assets/sounds/scan-beep.mp3 && echo "scan-beep.mp3 exists and is non-empty" || echo "MISSING"

# Run existing tests to confirm no regressions
npx jest

# Verify Expo prebuild succeeds
npx expo prebuild --clean
```

## 8. Design Deviations

None.