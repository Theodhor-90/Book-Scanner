Now I have all the context I need. Let me produce the implementation plan.

# Task 3: Implement Permission Denied Fallback UI — Implementation Plan

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `components/PermissionDeniedFallback.tsx` | Create | A React Native component that displays a centered message explaining camera access is required, with an "Open Settings" button that calls `Linking.openSettings()`. |
| 2 | `hooks/useCameraPermissionFlow.ts` | Modify | Add an `AppState` change listener that re-checks camera permission status when the app transitions to the `"active"` state, updating the `permissionStatus` value so consumers can react to permission grants made in device settings. |

## 2. Dependencies

- **No new packages required.** All APIs used are already available:
  - `Linking` and `AppState` from `react-native` (built-in)
  - `Camera.getCameraPermissionStatus()` from `react-native-vision-camera` (installed in Task 1)
- **Task 2 must be complete** — the `useCameraPermissionFlow` hook must exist as the foundation for the `AppState` listener integration.

## 3. Implementation Details

### 3.1 `components/PermissionDeniedFallback.tsx` (Create)

**Purpose:** Presentational component shown when camera permission is `"denied"` or `"restricted"`.

**Exports:**
- `PermissionDeniedFallback` — default export, a React functional component with no props.

**Key logic:**
- Renders a `View` container centered both horizontally and vertically (`flex: 1`, `justifyContent: 'center'`, `alignItems: 'center'`), with a reasonable horizontal padding (e.g., 32).
- Displays a `Text` element with the message: `"Camera access is required to scan ISBN barcodes. Please enable it in your device settings."`
  - Text is centered (`textAlign: 'center'`), with a readable font size (16) and a muted color (e.g., `'#555'`).
- Displays a `Pressable` (or `TouchableOpacity`) button labeled `"Open Settings"` below the message.
  - The button has a visible background color (e.g., `'#007AFF'`) with white text, rounded corners (`borderRadius: 8`), and padding (`paddingVertical: 12`, `paddingHorizontal: 24`).
  - Has a `marginTop` of 20 to separate it from the message text.
  - `onPress` calls `Linking.openSettings()`.
- Uses `StyleSheet.create()` for all styles (consistent with `App.tsx` conventions).

### 3.2 `hooks/useCameraPermissionFlow.ts` (Modify)

**Purpose:** Extend the existing hook to re-check permission when the app returns to the foreground.

**Current exports (unchanged):**
- `useCameraPermissionFlow()` returning `{ permissionStatus: CameraPermissionStatus }`.

**Changes:**
- Import `AppState` from `react-native` (alongside the existing `Alert` import).
- Import `useRef` from `react` (alongside the existing `useState`, `useEffect` imports).
- Add a second `useEffect` that registers an `AppState` change listener:
  - Use `useRef` to track the previous `AppState` value (initialized to `AppState.currentState`).
  - Subscribe via `AppState.addEventListener('change', handler)`.
  - The handler checks: if the new state is `'active'` and the previous state was not `'active'` (i.e., the app just came to the foreground):
    - Call `Camera.getCameraPermissionStatus()`.
    - Call `setPermissionStatus(newStatus)` to update the exposed value.
  - Always update the ref to the new state value.
  - Return a cleanup function that calls `subscription.remove()` on the event subscription.
- This second `useEffect` has an empty dependency array `[]` — it runs once on mount and cleans up on unmount.

**Why a separate `useEffect`:** The existing `useEffect` handles the initial mount flow (checking status and showing the alert). The `AppState` listener is a separate concern — it monitors foreground transitions for the lifetime of the component. Keeping them in separate effects makes each one self-contained and avoids mixing the one-shot alert logic with the ongoing listener.

## 4. API Contracts

**`PermissionDeniedFallback` component:**
- **Props:** None.
- **Renders:** A centered message and an "Open Settings" button. No output values or callbacks.

**`useCameraPermissionFlow` hook (unchanged signature):**
- **Input:** None.
- **Output:** `{ permissionStatus: CameraPermissionStatus }` where `CameraPermissionStatus` is `'not-determined' | 'denied' | 'restricted' | 'granted'`.
- **Behavior change:** `permissionStatus` now also updates when the app transitions to the foreground and the OS-level permission has changed (e.g., user granted permission in device settings).

## 5. Test Plan

No automated test framework is currently configured in the project (`package.json` has no test script or testing dependencies). Verification is manual on a physical device.

**Manual test cases:**

1. **Denied permission shows fallback UI:**
   - Deny camera permission when prompted → verify the `PermissionDeniedFallback` component renders with the expected message and "Open Settings" button.

2. **"Open Settings" button navigates to device settings:**
   - Tap "Open Settings" → verify the device's app settings page opens via `Linking.openSettings()`.

3. **Foreground re-check — permission granted in settings:**
   - From the fallback UI, tap "Open Settings", grant camera permission in device settings, return to the app → verify the fallback UI is replaced (hook's `permissionStatus` updates to `'granted'`).

4. **Foreground re-check — permission still denied:**
   - From the fallback UI, go to device settings but do NOT grant permission, return to the app → verify the fallback UI remains visible, no additional alerts are shown.

5. **Listener cleanup:**
   - Navigate away from the screen that uses the hook (once navigation is wired in Phase 3) → verify no console warnings about state updates on unmounted components (confirms `subscription.remove()` cleanup works).

## 6. Implementation Order

1. **Modify `hooks/useCameraPermissionFlow.ts`** — Add the `AppState` listener in a new `useEffect`. This is done first because it is the prerequisite behavior that the fallback UI relies on (permission re-checking on foreground).

2. **Create `components/PermissionDeniedFallback.tsx`** — Create the presentational fallback component with the message and "Open Settings" button.

## 7. Verification Commands

```bash
# Type-check the project to ensure no TypeScript errors
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx tsc --noEmit

# Lint check
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo lint

# Verify prebuild still succeeds with changes
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo prebuild --clean --no-install
```

## 8. Design Deviations

None.