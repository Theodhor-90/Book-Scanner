Now I have all the context I need. Here is the phase specification:

# Phase 2: Camera Integration

## Goal

Install and configure `react-native-vision-camera` with its Expo config plugin, implement a camera permission request flow that prompts the user with a clear rationale message on first launch and displays a fallback UI directing the user to device settings when permission is denied, and render a full-screen camera viewfinder component that displays the live camera feed — so that the Scanner screen shows a working camera preview and handles all permission states gracefully.

## Design Decisions

- **`react-native-vision-camera` as the scanner library:** This is the scanner library specified in the master plan's technical stack. It provides high-performance camera access with frame processor support needed for barcode detection in Milestone 2.
- **Expo config plugin for native configuration:** `react-native-vision-camera` provides an Expo config plugin that handles native setup (linking, permission entries in Info.plist / AndroidManifest.xml). Since Phase 1 already declared camera permissions in `app.config.ts`, the config plugin must integrate without duplicating or conflicting with existing permission declarations.
- **Two-state permission flow:** The permission UX has exactly two states: (1) an initial prompt with a rationale message explaining why camera access is needed, and (2) a denied/blocked state with a fallback UI directing the user to device settings. This matches the milestone spec's exit criteria for permission handling.
- **Full-screen viewfinder:** The camera viewfinder fills the entire screen area, as specified in the master plan's Scanner screen description. This component will become the Scanner tab's main content when navigation is added in Phase 3.

## Tasks

1. **Install and configure `react-native-vision-camera`** — Install the `react-native-vision-camera` package and add its Expo config plugin to `app.config.ts`. Verify that `npx expo prebuild` still generates native projects without errors after adding the plugin. Confirm the plugin does not conflict with the camera permission declarations already present from Phase 1.

2. **Implement camera permission request flow** — Implement the logic to request camera permission on first launch. Display a clear rationale message explaining why the app needs camera access before triggering the system permission dialog. Handle the permission response: if granted, proceed to show the camera; if denied or blocked, transition to the fallback UI.

3. **Implement permission denied fallback UI** — Create the fallback UI that is displayed when camera permission is denied. The fallback must clearly communicate that camera access is required and direct the user to the device settings to grant permission. If the user returns to the app after granting permission in settings, the camera viewfinder should appear.

4. **Render full-screen camera viewfinder** — Create a full-screen camera viewfinder component that displays the live camera feed using `react-native-vision-camera`. The viewfinder should fill the available screen area and display the rear-facing camera. Verify the camera feed renders correctly on a physical device via the dev client.

## Exit Criteria

1. `react-native-vision-camera` is installed and its Expo config plugin is configured in `app.config.ts`
2. `npx expo prebuild` generates native projects without errors after adding the vision-camera plugin
3. App builds and runs on a physical device via dev client with the camera feed visible
4. Camera permission is requested on first launch with a clear rationale message
5. Camera viewfinder renders full-screen displaying the live camera feed
6. Denied camera permission shows a fallback UI directing the user to device settings

## Dependencies

- **Phase 1 (Project Scaffolding):** Requires the initialized Expo project with `expo-dev-client`, TypeScript configuration, bundle identifiers, camera permission declarations in `app.config.ts`, and passing `npx expo prebuild`

## Artifacts

- `app.config.ts` — updated with `react-native-vision-camera` Expo config plugin
- `package.json` — updated with `react-native-vision-camera` dependency
- Camera permission request component/logic
- Permission denied fallback UI component
- Full-screen camera viewfinder component