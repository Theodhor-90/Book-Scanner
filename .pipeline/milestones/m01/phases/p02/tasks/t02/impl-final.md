Both verification commands pass. Here's the summary:

- **`hooks/useCameraPermissionFlow.ts`** — Created. Custom hook that checks camera permission on mount via `Camera.getCameraPermissionStatus()`, shows `Alert.alert()` pre-prompt when `'not-determined'`, calls `Camera.requestCameraPermission()` on "Continue" tap, and exposes `permissionStatus` for consumer UI decisions.