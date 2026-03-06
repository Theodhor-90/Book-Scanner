Confirmed — the project has `app.json`, not `app.config.ts`. Now I'll produce the revised specification.

# Phase 2: Camera Integration

## Goal

Install and configure `react-native-vision-camera` with its Expo config plugin, implement a camera permission request flow that prompts the user with a clear rationale message on first launch and displays a fallback UI directing the user to device settings when permission is denied, and render a full-screen camera viewfinder component that displays the live camera feed — so that the Scanner screen shows a working camera preview and handles all permission states gracefully.

## Design Decisions

- **`react-native-vision-camera` as the scanner library:** This is the scanner library specified in the master plan's technical stack. No other camera libraries are under consideration.
- **Expo config plugin for native configuration:** `react-native-vision-camera` provides an Expo config plugin that handles native setup (linking, permission entries in Info.plist / AndroidManifest.xml). The plugin is added to the `plugins` array in `app.json`. Since Phase 1 already declared camera permission strings in `app.json`, the config plugin must integrate without duplicating or conflicting with existing permission declarations — verify by inspecting the generated native files after prebuild.
- **Two-state permission flow with a pre-prompt alert:** The permission UX has exactly two states: (1) a pre-prompt `Alert.alert()` dialog explaining why camera access is needed, with a "Continue" button that triggers the native OS permission dialog, and (2) a denied/blocked state with a fallback UI directing the user to device settings. The `Alert.alert()` is chosen over a full-screen rationale page because the rationale is a single sentence and does not warrant dedicated screen real estate.
- **Full-screen viewfinder using the wide-angle back camera:** The camera viewfinder fills the entire screen area. The device used is explicitly the wide-angle back camera (the default back-facing camera), as this is the standard choice for barcode scanning and the most universally available rear camera on all devices.
- **Permission re-check on app foreground:** When the user returns to the app from device settings, the permission status is re-checked automatically via an `AppState` change listener (listening for the transition to `"active"`). If permission was granted in settings, the camera viewfinder replaces the fallback UI. If permission remains denied, the fallback UI stays visible with no additional prompts.

## Tasks

1. **Install `react-native-vision-camera` and configure the Expo plugin** — Install the `react-native-vision-camera` package. Add the vision-camera Expo config plugin to the `plugins` array in `app.json`. Ensure there are no conflicts with the camera permission declarations already present from Phase 1 (inspect generated `Info.plist` and `AndroidManifest.xml`). After configuration, run `npx expo prebuild --clean` and verify it generates native projects without errors.

2. **Implement camera permission request flow** — Implement the logic to request camera permission on first launch. On mount, check the current camera permission status using `react-native-vision-camera`'s `getCameraPermissionStatus()`. If the status is `"not-determined"`, display an `Alert.alert()` with: title "Camera Access", message "Book Scanner needs camera access to scan ISBN barcodes from your books.", and a "Continue" button. When the user taps "Continue", call `requestCameraPermission()` to trigger the native OS permission dialog. If the resulting status is `"granted"`, proceed to show the camera viewfinder. If the status is `"denied"` or `"restricted"`, transition to the fallback UI.

3. **Implement permission denied fallback UI** — Create the fallback UI component displayed when camera permission is denied or restricted. The fallback shows a centered message communicating that camera access is required for scanning, and a button labeled "Open Settings" that calls `Linking.openSettings()` to take the user to the device's app settings page. Register an `AppState` change listener that re-checks camera permission status when the app transitions to the `"active"` state. If permission is now granted, replace the fallback UI with the camera viewfinder. If permission remains denied, the fallback UI stays visible unchanged (no re-prompting).

4. **Render full-screen camera viewfinder** — Create a full-screen camera viewfinder component using `react-native-vision-camera`'s `<Camera>` component. Configure it with `device` set to the default back-facing camera obtained via `useCameraDevice('back')`, and set `isActive={true}`. The component must fill the entire available screen area (using `StyleSheet.absoluteFill` or equivalent). Verify the camera feed renders correctly on a physical device via the dev client.

## Exit Criteria

1. `react-native-vision-camera` is installed and its Expo config plugin is configured in `app.json`
2. `npx expo prebuild --clean` generates native projects without errors after adding the vision-camera plugin
3. App builds and runs on a physical device via dev client with the camera feed visible
4. On first launch, an `Alert.alert()` displays the camera access rationale, followed by the native OS permission dialog when the user taps "Continue"
5. Camera viewfinder renders full-screen displaying the live feed from the wide-angle back camera
6. Denied camera permission shows a fallback UI with an "Open Settings" button that calls `Linking.openSettings()`
7. Returning to the app after granting permission in device settings automatically shows the camera viewfinder (via `AppState` listener)

## Dependencies

- **Phase 1 (Project Scaffolding):** Requires the initialized Expo project with `expo-dev-client`, TypeScript configuration, `app.json` with bundle identifiers and camera permission declarations, and passing `npx expo prebuild`

## Artifacts

- `app.json` — updated with `react-native-vision-camera` Expo config plugin in the `plugins` array
- `package.json` — updated with `react-native-vision-camera` dependency
- Camera permission request component/logic (using `Alert.alert()` pre-prompt and `requestCameraPermission()`)
- Permission denied fallback UI component (with "Open Settings" button and `AppState` re-check listener)
- Full-screen camera viewfinder component (using `<Camera>` with the back device)