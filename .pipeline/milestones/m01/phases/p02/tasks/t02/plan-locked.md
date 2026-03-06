Now I have a complete understanding of the codebase state, the task requirements, and the sibling task boundaries. Here is the implementation plan:

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `hooks/useCameraPermissionFlow.ts` | Create | Custom hook encapsulating camera permission logic: checks status on mount, shows `Alert.alert()` pre-prompt when `"not-determined"`, calls `requestCameraPermission()`, and exposes the current permission status so the Scanner screen can conditionally render the viewfinder or fallback UI. |

## 2. Dependencies

- **`react-native-vision-camera`** (already installed by Task t01 — `^4.7.3`) — provides `Camera.getCameraPermissionStatus()` and `Camera.requestCameraPermission()` static methods.
- **`react-native`** (already installed — `0.83.2`) — provides `Alert` from core.
- No new packages need to be installed.

## 3. Implementation Details

### `hooks/useCameraPermissionFlow.ts`

**Purpose:** Encapsulate all camera permission request logic in a single custom hook. The Scanner screen (built in Task 4) will call this hook and use the returned `permissionStatus` to decide whether to render the camera viewfinder or the fallback UI (built in Task 3).

**Exports:**

```typescript
export function useCameraPermissionFlow(): {
  permissionStatus: CameraPermissionStatus;
};
```

**Interfaces/Contracts:**

- **Input:** None (the hook is self-contained).
- **Output:** An object with a single field:
  - `permissionStatus: CameraPermissionStatus` — one of `'granted'`, `'not-determined'`, `'denied'`, `'restricted'`. Consumers use this value to decide which UI to render:
    - `'granted'` → render camera viewfinder (Task 4)
    - `'denied'` or `'restricted'` → render fallback UI (Task 3)
    - `'not-determined'` → permission flow is in progress (the hook handles the alert and request automatically)

**Key Logic:**

1. **State:** A single `React.useState<CameraPermissionStatus>` initialized to `'not-determined'`.

2. **On mount (`React.useEffect` with `[]` dependency):**
   - Call `Camera.getCameraPermissionStatus()` to get the current status.
   - If `'granted'`: set state to `'granted'` and return.
   - If `'denied'` or `'restricted'`: set state to the returned value and return.
   - If `'not-determined'`: show the `Alert.alert()` pre-prompt:
     - **Title:** `"Camera Access"`
     - **Message:** `"Book Scanner needs camera access to scan ISBN barcodes from your books."`
     - **Buttons:** A single button `{ text: "Continue", onPress: <callback> }`
     - The `onPress` callback calls `Camera.requestCameraPermission()` (returns `Promise<CameraPermissionRequestResult>`) and sets state based on the result:
       - `'granted'` → set state to `'granted'`
       - `'denied'` → set state to `'denied'`

3. **No AppState listener** — that is Task 3's responsibility. This hook handles only the initial permission check and the first-launch pre-prompt flow.

4. **No cleanup needed** — no subscriptions or listeners are created.

**Type imports:**

```typescript
import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import type { CameraPermissionStatus } from 'react-native-vision-camera';
```

**Full implementation:**

```typescript
import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import type { CameraPermissionStatus } from 'react-native-vision-camera';

export function useCameraPermissionFlow(): {
  permissionStatus: CameraPermissionStatus;
} {
  const [permissionStatus, setPermissionStatus] =
    useState<CameraPermissionStatus>('not-determined');

  useEffect(() => {
    const status = Camera.getCameraPermissionStatus();

    if (status !== 'not-determined') {
      setPermissionStatus(status);
      return;
    }

    Alert.alert(
      'Camera Access',
      'Book Scanner needs camera access to scan ISBN barcodes from your books.',
      [
        {
          text: 'Continue',
          onPress: async () => {
            const result = await Camera.requestCameraPermission();
            setPermissionStatus(result);
          },
        },
      ],
    );
  }, []);

  return { permissionStatus };
}
```

## 4. API Contracts

**`useCameraPermissionFlow` hook:**

```typescript
// Usage
const { permissionStatus } = useCameraPermissionFlow();

// Return shape
{
  permissionStatus: 'granted' | 'not-determined' | 'denied' | 'restricted'
}
```

**Behavior by initial permission state:**

| Initial Status | Hook Behavior | Final `permissionStatus` |
|---|---|---|
| `'not-determined'` | Shows Alert → user taps "Continue" → native dialog | `'granted'` or `'denied'` |
| `'granted'` | Sets state immediately | `'granted'` |
| `'denied'` | Sets state immediately | `'denied'` |
| `'restricted'` | Sets state immediately | `'restricted'` |

**Note on `requestCameraPermission()` return type:** The static method returns `Promise<CameraPermissionRequestResult>` which is `'granted' | 'denied'`. This is a subset of `CameraPermissionStatus` (`'granted' | 'not-determined' | 'denied' | 'restricted'`), so assigning the result directly to the `CameraPermissionStatus` state is type-safe without any cast.

## 5. Test Plan

**Test setup:** No testing framework is currently configured in the project (no `jest.config.*`, no test scripts in `package.json`). The task spec does not require automated tests. Verification is manual on a physical device.

**Manual test cases (matching verification criteria from the task spec):**

1. **First launch (not-determined):** Reset app permissions on the device (or fresh install). Launch the app. Verify an `Alert.alert()` appears with title "Camera Access", message "Book Scanner needs camera access to scan ISBN barcodes from your books.", and a "Continue" button.

2. **Tap "Continue" → Grant:** Tap "Continue" in the alert. The native OS permission dialog appears. Grant permission. Verify `permissionStatus` becomes `'granted'` (viewfinder should render once Task 4 is complete).

3. **Tap "Continue" → Deny:** Tap "Continue" in the alert. The native OS permission dialog appears. Deny permission. Verify `permissionStatus` becomes `'denied'` (fallback UI should render once Task 3 is complete).

4. **Subsequent launch (already granted):** Close and reopen the app after granting permission. Verify no alert is shown and `permissionStatus` is `'granted'` immediately.

5. **Subsequent launch (already denied):** Close and reopen the app after denying permission. Verify no alert is shown and `permissionStatus` is `'denied'` immediately.

## 6. Implementation Order

1. Create the `hooks/` directory at the project root.
2. Create `hooks/useCameraPermissionFlow.ts` with the full implementation as specified in section 3.

This is a single-file deliverable so only one step is needed.

## 7. Verification Commands

```bash
# Verify TypeScript compilation succeeds
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx tsc --noEmit

# Verify the file exists and exports the hook
ls -la hooks/useCameraPermissionFlow.ts
```

**Note:** Runtime verification (manual testing on a physical device) requires building the app with `npx expo run:ios` or `npx expo run:android` and testing the permission flow as described in section 5. This cannot be done via shell commands alone since camera permissions require physical device interaction.

## 8. Design Deviations

**Deviation 1: Hook placement**

- **What the task spec says:** "A new or existing component/hook that encapsulates the camera permission logic (e.g., within the Scanner screen or a dedicated hook)"
- **Choice made:** A dedicated hook file at `hooks/useCameraPermissionFlow.ts` rather than embedding the logic directly in the Scanner screen.
- **Why:** The task spec explicitly allows both approaches. A dedicated hook is chosen because: (a) Task 3 states "The permission logic from Task 2 may need to be updated to integrate the `AppState` listener" — having the logic in a separate file makes Task 3's modifications cleaner; (b) Task 4 says the Scanner screen "may need updates to render the viewfinder in the correct permission state" — a hook with a clear return type makes this integration straightforward.

**Deviation 2: `setPermissionStatus(result)` accepts `CameraPermissionRequestResult` into `CameraPermissionStatus` state**

- **What could be a concern:** `requestCameraPermission()` returns `CameraPermissionRequestResult` (`'granted' | 'denied'`), while the state type is `CameraPermissionStatus` (`'granted' | 'not-determined' | 'denied' | 'restricted'`).
- **Why this is correct:** `CameraPermissionRequestResult` is a subtype of `CameraPermissionStatus` — both `'granted'` and `'denied'` are valid members of the wider union. TypeScript allows this assignment without any cast. No deviation from the spec is needed; this is noted for implementer clarity.