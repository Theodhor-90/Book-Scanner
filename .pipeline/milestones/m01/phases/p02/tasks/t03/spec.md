# Task 3: Implement permission denied fallback UI

## Objective

Create the fallback UI component displayed when camera permission is denied or restricted, including an "Open Settings" button and automatic permission re-checking when the app returns to the foreground.

## Deliverables

- A fallback UI component shown in place of the camera viewfinder when permission is denied/restricted
- An "Open Settings" button that opens the device's app settings page
- An `AppState` change listener that re-checks permission when the app becomes active

## Files to Create or Modify

- A new component for the permission denied fallback UI (or integrated into the Scanner screen)
- The permission logic from Task 2 may need to be updated to integrate the `AppState` listener

## Implementation Details

1. Create a fallback UI component with:
   - A centered message communicating that camera access is required for scanning (e.g., "Camera access is required to scan ISBN barcodes. Please enable it in your device settings.")
   - A button labeled **"Open Settings"** that calls `Linking.openSettings()` from React Native to navigate the user to the device's app settings page
2. Register an `AppState` change listener (using React Native's `AppState` API) that fires when the app transitions to the `"active"` state:
   - On each `"active"` transition, call `getCameraPermissionStatus()` to re-check permission
   - If permission is now `"granted"`, replace the fallback UI with the camera viewfinder
   - If permission remains `"denied"` or `"restricted"`, keep the fallback UI visible unchanged — do **not** re-prompt or show any additional alerts
3. Clean up the `AppState` listener on component unmount to prevent memory leaks.

## Dependencies

- Task 2 must be complete — the permission request flow must exist so the fallback UI can be triggered when permission is denied.

## Verification Criteria

1. When camera permission is denied, the fallback UI is displayed with a clear message and an "Open Settings" button
2. Tapping "Open Settings" opens the device's app settings page via `Linking.openSettings()`
3. Returning to the app after granting permission in device settings automatically replaces the fallback UI with the camera viewfinder (no manual refresh needed)
4. Returning to the app with permission still denied keeps the fallback UI visible without any additional prompts
5. The `AppState` listener is properly cleaned up on component unmount