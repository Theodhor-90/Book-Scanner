# Milestone 1: Foundation

## Goal

Set up the Expo project with a custom development client, integrate react-native-vision-camera, and render a working camera viewfinder with proper permission handling, then wire up bottom-tab navigation across the three-screen skeleton (Scanner, History, Settings) so the app launches, displays a live camera feed on the Scanner tab, and allows navigating to placeholder History and Settings tabs.

## Scope

- Initialize an Expo project with TypeScript and configure it for custom dev client builds (`expo-dev-client`)
- Configure ESLint for the project
- Set up `app.json` / `app.config.ts` with bundle identifiers and camera permission declarations
- Install and configure `react-native-vision-camera` with its Expo config plugin
- Implement camera permission request flow with a rationale prompt and a denial fallback UI
- Render a full-screen camera viewfinder component on the Scanner screen
- Install React Navigation with bottom tabs
- Create three screens: Scanner (live camera), History (placeholder), Settings (placeholder)
- Wire up tab navigation between all three screens

## Phases

### Phase 1: Project Scaffolding

Initialize the Expo project using the TypeScript template. Install and configure `expo-dev-client` for custom development builds. Set up ESLint. Configure `app.json` or `app.config.ts` with iOS and Android bundle identifiers and camera permission declarations (`NSCameraUsageDescription` on iOS, camera permission on Android).

### Phase 2: Camera Integration

Install `react-native-vision-camera` and configure its Expo config plugin. Implement the camera permission request flow: on first launch, prompt the user with a clear rationale message explaining why camera access is needed; if permission is denied, display a fallback UI that directs the user to the device settings to grant permission. Render a full-screen camera viewfinder component.

### Phase 3: Navigation Shell

Install React Navigation with the bottom-tabs navigator. Create the three-screen structure: Scanner (renders the camera viewfinder from Phase 2), History (placeholder content), and Settings (placeholder content). Wire up the tab navigator so tapping each tab switches between the three screens.

## Exit Criteria

1. `npx expo prebuild` generates native projects without errors
2. App builds and runs on a physical device via dev client
3. Camera permission is requested on first launch with a clear rationale message
4. Camera viewfinder renders full-screen on the Scanner tab
5. Denied camera permission shows a fallback UI directing the user to device settings
6. Bottom tab navigation switches between Scanner, History (placeholder), and Settings (placeholder)

## Dependencies

- Node.js and npm/yarn installed on the development machine
- Expo CLI installed globally
- A physical iOS or Android device for testing (camera cannot be tested in simulator)
- An Apple Developer account (for iOS dev client builds) or Android device with USB debugging enabled