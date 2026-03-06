I have enough information from the codebase to produce the plan. Here is the complete task plan:

## 1. Deliverables

- `package.json` — updated with `react-native-vision-camera` added to `dependencies`
- `app.json` — updated with the `react-native-vision-camera` Expo config plugin in the `plugins` array

No new files are created. Only these two existing files are modified.

## 2. Dependencies

- **`react-native-vision-camera`** — to be installed via `npm install react-native-vision-camera`. This is the camera library specified in the master plan's technical stack. The latest version (v4.x) supports React Native 0.83 and Expo SDK 55.
- **Phase 1 completion** — requires the initialized Expo project with `expo-dev-client`, TypeScript, `app.json` with bundle identifiers and camera permission declarations (`NSCameraUsageDescription` on iOS, `CAMERA` permission on Android), and a passing `npx expo prebuild`. All confirmed present in the current codebase.

No other new dependencies are required.

## 3. Implementation Details

### package.json

- `react-native-vision-camera` is added to the `dependencies` object via `npm install react-native-vision-camera`.
- No version pinning beyond npm's default semver range is needed.

### app.json

- Add a `"plugins"` array to the `"expo"` object (the array does not currently exist in `app.json`).
- Add `"react-native-vision-camera"` as an entry in the `plugins` array.
- The plugin configuration must be aware that Phase 1 already declared camera permissions:
  - iOS: `expo.ios.infoPlist.NSCameraUsageDescription` is already set to `"Book Scanner needs camera access to scan ISBN barcodes from books"`
  - Android: `expo.android.permissions` already includes `"CAMERA"`
- The `react-native-vision-camera` Expo config plugin accepts an optional configuration object to set the `NSCameraUsageDescription` string. To avoid conflicts, pass the plugin with a `cameraPermissionText` that matches the existing string exactly, ensuring only one `NSCameraUsageDescription` entry appears in the generated `Info.plist`. The plugin entry in `app.json` should be:
  ```json
  ["react-native-vision-camera", {
    "cameraPermissionText": "Book Scanner needs camera access to scan ISBN barcodes from books"
  }]
  ```
- After modifying `app.json`, run `npx expo prebuild --clean` and inspect the generated native files to verify no duplicate permission entries.

### Verification of generated native files

After `npx expo prebuild --clean`:

- **iOS `Info.plist`** (at `ios/bookscanner/Info.plist`): Must contain exactly one `<key>NSCameraUsageDescription</key>` entry with the value `"Book Scanner needs camera access to scan ISBN barcodes from books"`. Search for all occurrences of `NSCameraUsageDescription` and confirm the count is 1.
- **Android `AndroidManifest.xml`** (at `android/app/src/main/AndroidManifest.xml`): Must contain exactly one `<uses-permission android:name="android.permission.CAMERA"/>` entry. Search for all occurrences of `android.permission.CAMERA` and confirm the count is 1.

## 4. API Contracts

N/A — this task modifies configuration files only and does not introduce any application-level API surface.

## 5. Test Plan

This task is a configuration/installation task with no application code. Verification is performed via CLI commands rather than unit tests.

| Test | What it verifies |
|------|-----------------|
| `react-native-vision-camera` in `package.json` dependencies | Package is installed |
| `react-native-vision-camera` plugin in `app.json` plugins array | Expo config plugin is registered |
| `npx expo prebuild --clean` exits with code 0 | Native project generation succeeds with the new plugin |
| Exactly one `NSCameraUsageDescription` in generated `Info.plist` | No duplicate iOS camera permission entries |
| Exactly one `android.permission.CAMERA` in generated `AndroidManifest.xml` | No duplicate Android camera permission entries |

## 6. Implementation Order

1. **Install `react-native-vision-camera`** — run `npm install react-native-vision-camera` from the project root. Confirm the package appears in `package.json` dependencies.
2. **Add the Expo config plugin to `app.json`** — add the `"plugins"` array with the `react-native-vision-camera` entry and `cameraPermissionText` configuration.
3. **Run `npx expo prebuild --clean`** — regenerate native projects with the new plugin.
4. **Verify no duplicate permissions** — inspect generated `ios/bookscanner/Info.plist` for exactly one `NSCameraUsageDescription` and `android/app/src/main/AndroidManifest.xml` for exactly one `android.permission.CAMERA`.

## 7. Verification Commands

```bash
# 1. Confirm react-native-vision-camera is in dependencies
node -e "const p = require('./package.json'); if (p.dependencies['react-native-vision-camera']) console.log('OK: react-native-vision-camera found in dependencies'); else { console.error('FAIL'); process.exit(1); }"

# 2. Confirm plugin is in app.json
node -e "const a = require('./app.json'); const plugins = a.expo.plugins || []; const found = plugins.some(p => (Array.isArray(p) ? p[0] : p) === 'react-native-vision-camera'); if (found) console.log('OK: plugin found in app.json'); else { console.error('FAIL'); process.exit(1); }"

# 3. Regenerate native projects
npx expo prebuild --clean

# 4. Verify no duplicate iOS camera permission
grep -c 'NSCameraUsageDescription' ios/bookscanner/Info.plist
# Expected output: 1

# 5. Verify no duplicate Android camera permission
grep -c 'android.permission.CAMERA' android/app/src/main/AndroidManifest.xml
# Expected output: 1
```

## 8. Design Deviations

**Plugin `cameraPermissionText` configuration:**

- The task spec says to "ensure there are no conflicts with the camera permission declarations already present from Phase 1" and to "inspect generated Info.plist and AndroidManifest.xml."
- The `react-native-vision-camera` Expo config plugin, when added without configuration, writes its own default `NSCameraUsageDescription` string to `Info.plist`. This can conflict with the value already declared in `app.json` under `expo.ios.infoPlist.NSCameraUsageDescription`.
- To prevent this conflict, the plugin is configured with an explicit `cameraPermissionText` matching the existing permission string. This ensures the plugin and the existing `infoPlist` declaration produce the same value, resulting in exactly one entry in the generated `Info.plist`. This is a minor implementation detail, not a deviation from scope — the task spec explicitly requires preventing conflicts.

No other deviations from the task or phase spec are needed.