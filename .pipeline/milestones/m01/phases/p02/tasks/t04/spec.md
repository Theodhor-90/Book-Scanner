# Task 4: Render full-screen camera viewfinder

## Objective

Create a full-screen camera viewfinder component using `react-native-vision-camera`'s `<Camera>` component that displays the live feed from the default back-facing camera, filling the entire available screen area.

## Deliverables

- A full-screen camera viewfinder component using `<Camera>` from `react-native-vision-camera`
- The viewfinder configured to use the wide-angle back camera and filling the entire screen

## Files to Create or Modify

- A new camera viewfinder component, or integrated directly into the Scanner screen component
- The Scanner screen component may need updates to render the viewfinder in the correct permission state

## Implementation Details

1. Create a camera viewfinder component that uses `<Camera>` from `react-native-vision-camera`.
2. Obtain the back camera device using `useCameraDevice('back')` — this returns the default wide-angle back-facing camera, which is the standard choice for barcode scanning and the most universally available rear camera.
3. Configure the `<Camera>` component with:
   - `device` set to the device obtained from `useCameraDevice('back')`
   - `isActive={true}` to start the camera feed
4. Style the component to fill the entire available screen area using `StyleSheet.absoluteFill` or equivalent full-screen styling.
5. Handle the edge case where `useCameraDevice('back')` returns `null` (e.g., device has no back camera) — display an appropriate message.
6. This component should only be rendered when camera permission is `"granted"` (as determined by the permission flow from Tasks 2 and 3).

## Design Decisions

- **Wide-angle back camera:** Explicitly use the default back-facing camera as it is the standard for barcode scanning and universally available.
- **`StyleSheet.absoluteFill`:** Ensures the camera fills the entire screen area for an immersive scanning experience.

## Dependencies

- Task 1 must be complete — `react-native-vision-camera` must be installed.
- Tasks 2 and 3 must be complete — the permission flow must be in place so the viewfinder is only rendered when permission is granted.

## Verification Criteria

1. The `<Camera>` component renders using the back-facing camera device from `useCameraDevice('back')`
2. The camera viewfinder fills the entire available screen area
3. `isActive` is set to `true` and the live camera feed is visible
4. The viewfinder is only rendered when camera permission status is `"granted"`
5. The camera feed renders correctly on a physical device via the dev client
6. Edge case: if no back camera device is available, an appropriate fallback message is displayed