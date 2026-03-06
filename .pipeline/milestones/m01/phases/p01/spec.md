## Phase 1: Project Scaffolding

### Goal

Initialize a new Expo project using the TypeScript template, configure it for custom development client builds, set up linting, and declare all required bundle identifiers and permissions so that subsequent phases have a properly configured foundation to build upon.

### Deliverables

- A new Expo project initialized with the TypeScript template
- `expo-dev-client` installed and configured for custom development builds
- ESLint installed and configured for the project
- `app.json` or `app.config.ts` configured with:
  - iOS and Android bundle identifiers
  - Camera permission declarations (`NSCameraUsageDescription` on iOS, camera permission on Android)
- `npx expo prebuild` generates native projects without errors

### Technical Decisions & Constraints

- **Framework:** React Native + Expo with custom dev client (not Expo Go) — required because react-native-vision-camera needs native modules
- **Language:** TypeScript template must be used
- **Linting:** ESLint must be configured (standard Expo/React Native rules)
- **Permissions:** Camera permission declarations must be present in the app config even though the camera is not yet integrated — this prepares the native projects for Phase 2
- **Bundle identifiers:** Must be set for both iOS and Android platforms

### Dependencies

- None (this is the first phase)