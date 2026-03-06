# Task 2: Implement camera permission request flow

## Objective

Implement the logic to request camera permission on first launch using a two-step flow: first display an `Alert.alert()` pre-prompt explaining why camera access is needed, then trigger the native OS permission dialog.

## Deliverables

- Camera permission request logic that checks permission status on mount and drives the UI through the correct states
- An `Alert.alert()` pre-prompt shown when permission status is `"not-determined"`
- Correct handling of all permission outcomes (granted → show viewfinder, denied/restricted → show fallback UI)

## Files to Create or Modify

- A new or existing component/hook that encapsulates the camera permission logic (e.g., within the Scanner screen or a dedicated hook)

## Implementation Details

1. On component mount, call `getCameraPermissionStatus()` from `react-native-vision-camera` to check the current camera permission status.
2. If the status is `"not-determined"`:
   - Display an `Alert.alert()` with:
     - **Title:** "Camera Access"
     - **Message:** "Book Scanner needs camera access to scan ISBN barcodes from your books."
     - **Button:** "Continue" — when tapped, calls `requestCameraPermission()` to trigger the native OS permission dialog
3. After `requestCameraPermission()` resolves:
   - If the resulting status is `"granted"`, proceed to render the camera viewfinder
   - If the resulting status is `"denied"` or `"restricted"`, transition to the fallback UI (implemented in Task 3)
4. If the initial status on mount is already `"granted"`, render the camera viewfinder immediately.
5. If the initial status on mount is already `"denied"` or `"restricted"`, render the fallback UI immediately.

## Design Decisions

- **`Alert.alert()` over a full-screen rationale page:** The rationale is a single sentence and does not warrant dedicated screen real estate. A native alert is sufficient.
- **Pre-prompt before native dialog:** This gives the user context before the OS dialog appears, increasing the likelihood of granting permission.

## Dependencies

- Task 1 must be complete — `react-native-vision-camera` must be installed and configured.

## Verification Criteria

1. On first launch (permission not yet determined), an `Alert.alert()` displays with the correct title, message, and "Continue" button
2. Tapping "Continue" triggers the native OS camera permission dialog
3. Granting permission results in the camera viewfinder being shown
4. Denying permission results in the fallback UI being shown (placeholder acceptable if Task 3 is not yet complete)
5. On subsequent launches where permission is already granted, the viewfinder renders immediately without any alert
6. On subsequent launches where permission is already denied, the fallback UI renders immediately without any alert