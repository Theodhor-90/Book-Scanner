## Milestone 1: Foundation

### Goal

Set up the Expo project with a custom dev client, integrate react-native-vision-camera, and render a working camera viewfinder. After this milestone, the app launches and displays a live camera feed with proper permission handling.

### Technical Context

- **Framework:** React Native + Expo (dev client / custom development build)
- **Scanner camera:** react-native-vision-camera
- **App structure:** Three screens — Scanner, History, Settings (only Scanner is functional in this milestone; History and Settings are placeholders)

### Phases

1. **Project Scaffolding** — Initialize Expo project with TypeScript template, configure for dev client builds (expo-dev-client), set up ESLint, configure app.json/app.config.ts with bundle identifiers and permissions declarations.
2. **Camera Integration** — Install and configure react-native-vision-camera with Expo config plugin, implement camera permission request flow (prompt + denial fallback UI), render full-screen camera viewfinder component.
3. **Navigation Shell** — Install React Navigation (bottom tabs), create the three-screen skeleton (Scanner, History, Settings) with placeholder content on History and Settings, wire up tab navigation.

### Exit Criteria

1. `npx expo prebuild` generates native projects without errors
2. App builds and runs on a physical device via dev client
3. Camera permission is requested on first launch with a clear rationale message
4. Camera viewfinder renders full-screen on the Scanner tab
5. Denied camera permission shows a fallback UI directing the user to settings
6. Bottom tab navigation switches between Scanner, History (placeholder), and Settings (placeholder)