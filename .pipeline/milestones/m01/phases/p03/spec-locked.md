# Phase 3: Navigation Shell

## Goal

Install React Navigation with the bottom-tabs navigator, create the three-screen app structure (Scanner, History, Settings), wire the camera viewfinder component from Phase 2 into the Scanner tab, place placeholder content on the History and Settings tabs, and ensure tab navigation works correctly alongside the camera viewfinder so the app has its complete navigation skeleton.

## Design Decisions

- **Navigation library:** React Navigation with the `@react-navigation/bottom-tabs` package, as specified in the master plan.
- **Screen structure:** Exactly three tabs — Scanner, History, Settings — matching the master plan's app structure definition.
- **Camera lifecycle on tab switch:** The camera viewfinder must handle being on an inactive tab gracefully. When the user navigates away from the Scanner tab, the camera should stop consuming resources (deactivate the device). When the user returns to the Scanner tab, the camera should reactivate. React Navigation's focus/blur events or the `isFocused` hook will control this.
- **Placeholder screens:** History and Settings render minimal static content (a screen title and a brief message indicating future functionality). No interactive elements or data loading — these screens are replaced in Milestones 3 and 4 respectively.

## Tasks

1. **Install React Navigation dependencies** — Install `@react-navigation/native`, `@react-navigation/bottom-tabs`, and required peer dependencies (`react-native-screens`, `react-native-safe-area-context`). Verify that `npx expo prebuild` still succeeds after installation.

2. **Create bottom-tab navigator and screen components** — Create a tab navigator with three screens: Scanner, History, and Settings. Create the History and Settings screen components with placeholder content (screen title and a placeholder message). Wire the existing camera viewfinder component from Phase 2 into the Scanner screen.

3. **Handle camera lifecycle on tab switches** — Ensure the camera deactivates when the Scanner tab loses focus and reactivates when it regains focus, so the camera does not consume device resources while the user is on another tab.

4. **Verify navigation and camera integration** — Confirm that tab navigation switches between all three screens without errors, the camera viewfinder renders correctly when returning to the Scanner tab, and the permission flow (prompt and denial fallback UI) still works correctly within the tabbed navigation structure.

## Exit Criteria

1. Bottom tab navigation switches between Scanner, History (placeholder), and Settings (placeholder)
2. The Scanner tab renders the full-screen camera viewfinder from Phase 2
3. History and Settings tabs display placeholder content
4. The camera deactivates when navigating away from the Scanner tab and reactivates when returning
5. Camera permission request flow continues to work correctly within the tabbed navigation
6. `npx expo prebuild` generates native projects without errors

## Dependencies

- **Phase 2 (Camera Integration):** The working camera viewfinder component and permission handling flow must be complete and functional before this phase begins.

## Artifacts

- `package.json` — updated with React Navigation and peer dependency packages
- Navigator component file defining the bottom-tab navigator with three screens
- `HistoryScreen` component file with placeholder content
- `SettingsScreen` component file with placeholder content
- `ScannerScreen` component file (new or modified) integrating the camera viewfinder into the tab structure with focus-aware camera lifecycle