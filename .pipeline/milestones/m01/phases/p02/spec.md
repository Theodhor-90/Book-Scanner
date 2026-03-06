## Phase 2: Camera Integration

### Goal

Install and configure react-native-vision-camera with its Expo config plugin, implement a full camera permission request flow with rationale prompt and denial fallback UI, and render a full-screen camera viewfinder component that will serve as the core of the Scanner screen.

### Deliverables

- `react-native-vision-camera` installed and configured with its Expo config plugin
- Camera permission request flow that:
  - Prompts the user on first launch with a clear rationale message explaining why camera access is needed
  - If permission is denied, displays a fallback UI directing the user to device settings to grant permission
- A full-screen camera viewfinder component rendering the live camera feed
- App builds and runs on a physical device via dev client with the camera feed visible

### Technical Decisions & Constraints

- **Scanner library:** react-native-vision-camera (specified in master plan technical stack)
- **Expo config plugin:** Must use the vision-camera Expo config plugin for native configuration
- **Permission UX:** Two states must be handled — (1) initial prompt with rationale, (2) denied state with fallback UI pointing to device settings
- **Viewfinder:** Must be full-screen as it will become the Scanner tab's main content
- **Testing:** Camera functionality requires a physical device (cannot be tested in simulator)

### Dependencies

- **Phase 1 (Project Scaffolding):** Requires the initialized Expo project with dev client configuration, bundle identifiers, and camera permission declarations already in place