# Task: Create bottom-tab navigator and screen components

## Objective

Create a bottom-tab navigator with three screens (Scanner, History, Settings), implement placeholder content for History and Settings, and wire the existing camera viewfinder component from Phase 2 into the Scanner screen.

## Deliverables

- A navigator component file defining the bottom-tab navigator with three tabs: Scanner, History, Settings
- A `HistoryScreen` component file with placeholder content (screen title and a message like "Scan history will appear here")
- A `SettingsScreen` component file with placeholder content (screen title and a message like "Settings will appear here")
- A `ScannerScreen` component file (new or modified from Phase 2) that integrates the existing camera viewfinder into the tab structure
- The app's entry point updated to render the tab navigator wrapped in a `NavigationContainer`

## Implementation Details

- Use `@react-navigation/bottom-tabs` `createBottomTabNavigator()` to define the three tabs
- The tab order should be: Scanner, History, Settings (matching the master plan's screen ordering)
- Scanner tab renders the camera viewfinder component built in Phase 2 (Camera Integration)
- History and Settings tabs render minimal static content — a screen title and a brief placeholder message. No interactive elements or data loading (these screens are replaced in Milestones 3 and 4)
- Wrap the navigator in `NavigationContainer` from `@react-navigation/native`
- Ensure the camera viewfinder still renders full-screen on the Scanner tab
- The permission flow (camera permission prompt and denial fallback UI) from Phase 2 must continue to work within the tabbed structure

## Dependencies

- **t01**: React Navigation packages must be installed
- Phase 2's camera viewfinder component and permission handling must exist and be functional

## Verification Criteria

1. App launches and shows a bottom tab bar with three tabs: Scanner, History, Settings
2. Tapping each tab switches to the corresponding screen
3. Scanner tab renders the full-screen camera viewfinder
4. History tab shows placeholder content with a title
5. Settings tab shows placeholder content with a title
6. Camera permission request flow still works correctly when Scanner is inside the tab navigator