# Task 1: Install react-native-vision-camera and configure the Expo plugin

## Objective

Install the `react-native-vision-camera` package and integrate its Expo config plugin into the project so the native build system is correctly configured for camera access, without conflicting with the camera permission declarations already present from Phase 1.

## Deliverables

- `react-native-vision-camera` added as a dependency in `package.json`
- The vision-camera Expo config plugin added to the `plugins` array in `app.json`
- Native projects generated cleanly via `npx expo prebuild --clean` with no errors or duplicate permission declarations

## Files to Modify

- `package.json` — add `react-native-vision-camera` dependency
- `app.json` — add the `react-native-vision-camera` entry to the `plugins` array

## Implementation Details

1. Install `react-native-vision-camera` using the project's package manager.
2. Add the vision-camera Expo config plugin to the `plugins` array in `app.json`. The plugin handles native linking and permission entries in `Info.plist` (iOS) and `AndroidManifest.xml` (Android).
3. Since Phase 1 already declared camera permission strings (e.g., `NSCameraUsageDescription` on iOS, camera permission on Android) in `app.json`, verify that adding the config plugin does not create duplicate or conflicting permission entries. Inspect the generated `Info.plist` and `AndroidManifest.xml` after prebuild.
4. Run `npx expo prebuild --clean` and confirm it completes without errors.

## Dependencies

- Phase 1 (Project Scaffolding) must be complete — the Expo project with `expo-dev-client`, TypeScript, `app.json` with bundle identifiers and camera permission declarations must already exist.

## Verification Criteria

1. `react-native-vision-camera` appears in `package.json` dependencies
2. `app.json` contains the vision-camera plugin in the `plugins` array
3. `npx expo prebuild --clean` generates native projects without errors
4. Generated `Info.plist` contains exactly one `NSCameraUsageDescription` entry (no duplicates)
5. Generated `AndroidManifest.xml` contains the camera permission without duplication