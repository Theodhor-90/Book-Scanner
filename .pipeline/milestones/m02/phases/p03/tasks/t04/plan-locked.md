Now I have full context on the codebase. Let me produce the implementation plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `__tests__/scanFeedback.test.ts` | **Create** | New test file covering scan feedback behavior: session counter logic, feedback function invocation on valid scans, and verification that toggle constants gate each feedback channel |

## 2. Dependencies

- **Tasks t01, t02, t03** must be complete — the feedback hook (`hooks/useScanFeedback.ts`), scanner screen integration (`screens/ScannerScreen.tsx`), and counter badge (`components/ScanCounterBadge.tsx`) must all be implemented
- **Existing packages (already installed):** `jest`, `ts-jest`, `@testing-library/react`, `@testing-library/dom`, `@types/jest`
- **No new packages required** — all testing infrastructure is already in place

## 3. Implementation Details

### `__tests__/scanFeedback.test.ts`

**Purpose:** Test the `useScanFeedback` hook to verify that all three feedback channels (haptic, sound, toast) fire correctly on each invocation, and that the hardcoded toggle constants are set to `true`.

**Test Environment:** `jsdom` (via `@jest-environment jsdom` docblock, matching the pattern in `__tests__/useIsbnScanner.test.ts` and `__tests__/ScanCounterBadge.test.tsx`)

**Mocking Strategy:**

- **`expo-haptics`:** Mock the entire module. Provide `notificationAsync` as a `jest.fn()` and `NotificationFeedbackType` as `{ Success: 'success' }`. This allows verifying that `Haptics.notificationAsync(NotificationFeedbackType.Success)` is called on each `triggerFeedback` invocation.

- **`expo-av`:** Mock the `Audio` class. `Audio.Sound.createAsync` must return a resolved promise with `{ sound: { replayAsync: jest.fn(), unloadAsync: jest.fn() } }`. This allows verifying that `replayAsync` is called when sound plays. The `require('../assets/sounds/scan-beep.mp3')` call inside the hook needs to be handled — mock it with `jest.mock` for the asset path or let the module mock intercept it.

- **`react-native-toast-message`:** Mock as a module with a default export that has a `show` static method (`jest.fn()`). This allows verifying `Toast.show` is called with the correct parameters (type, text1, text2, position, visibilityTime).

**Exports/Interfaces:** None — this is a test file with no exports.

**Key Logic:**

1. **Session counter tests** — Render `useIsbnScanner` with a mock callback that increments a counter. Call `processBarcode` with valid ISBNs and verify the callback count. Call with the same ISBN within cooldown and verify no increment. Call with a different ISBN and verify increment. These tests leverage `useIsbnScanner` from the existing hook since the scan counter increment logic lives in `ScannerScreen`'s `handleIsbnScanned` callback (which calls `triggerFeedback` then `setScanCount`). Since we cannot easily test the full screen without mocking all of React Native, the session counter tests will verify the counter behavior through the `useIsbnScanner` hook's deduplication (already tested in `useIsbnScanner.test.ts`) combined with a counter-incrementing callback — mimicking the `ScannerScreen` pattern.

2. **Feedback invocation tests** — Render `useScanFeedback` via `renderHook`, wait for the sound to preload (the `useEffect` runs async `loadSound`), then call `triggerFeedback(isbn)` and assert all three mock functions were called.

3. **Toggle constant tests** — Import the module source and verify the hardcoded constants are `true` by reading them. Since the constants are module-scoped and not exported, the test will verify behavior indirectly: when `triggerFeedback` is called, all three channels fire (proving all three are enabled). A dedicated test will confirm no settings context or provider is involved by checking that the hook has no context dependencies.

**Detailed Test Cases:**

1. `triggerFeedback calls Haptics.notificationAsync with Success type` — Call `triggerFeedback('9780306406157')`, assert `Haptics.notificationAsync` was called once with `NotificationFeedbackType.Success`.

2. `triggerFeedback calls sound.replayAsync` — Call `triggerFeedback('9780306406157')` after sound preload, assert the mock `replayAsync` was called once.

3. `triggerFeedback calls Toast.show with correct parameters` — Call `triggerFeedback('9780306406157')`, assert `Toast.show` was called once with `{ type: 'success', text1: 'ISBN Scanned', text2: '9780306406157', position: 'bottom', visibilityTime: 2000 }`.

4. `triggerFeedback fires all three channels on each call` — Call `triggerFeedback` twice with different ISBNs, assert each mock was called exactly twice.

5. `useScanFeedback preloads sound on mount` — After rendering the hook, assert `Audio.Sound.createAsync` was called once.

6. `useScanFeedback unloads sound on unmount` — Render the hook, then unmount, assert `unloadAsync` was called.

7. `session counter increments on unique scans via useIsbnScanner callback` — Render `useIsbnScanner` with a counting callback, call `processBarcode` with ISBN A and ISBN B, verify callback called twice (count = 2).

8. `session counter does not increment on duplicate/cooldown scans` — Render `useIsbnScanner` with a counting callback, call `processBarcode` twice with the same ISBN without advancing time, verify callback called once (count = 1).

9. `session counter increments when same ISBN scanned after cooldown` — Use `jest.spyOn(Date, 'now')` to advance time past `SCAN_COOLDOWN_MS`, scan same ISBN again, verify callback called twice (count = 2).

## 4. API Contracts

N/A — this is a test file with no API surface.

## 5. Test Plan

### Test Setup

- **Jest environment:** `jsdom` (via docblock `/** @jest-environment jsdom */`)
- **Module mocks:** Declared at the top of the file via `jest.mock(...)` for `expo-haptics`, `expo-av`, and `react-native-toast-message`
- **Hook testing:** Use `renderHook` and `act` from `@testing-library/react` (matching existing test patterns)
- **Async handling:** The `useScanFeedback` hook's `useEffect` calls `loadSound()` asynchronously. Tests must flush the promise queue after rendering the hook before calling `triggerFeedback`. Use `await act(async () => {})` to flush microtasks.
- **Timer/Date mocking:** For cooldown tests, use `jest.spyOn(Date, 'now')` (matching the pattern in `useIsbnScanner.test.ts`)

### Test Specifications

#### Describe: `useScanFeedback`

| # | Test Name | Setup | Action | Assertion |
|---|-----------|-------|--------|-----------|
| 1 | calls Haptics.notificationAsync with Success type | Render hook, flush async | `triggerFeedback('9780306406157')` | `Haptics.notificationAsync` called with `NotificationFeedbackType.Success` |
| 2 | calls sound.replayAsync on trigger | Render hook, flush async | `triggerFeedback('9780306406157')` | Mock `replayAsync` called once |
| 3 | calls Toast.show with correct parameters | Render hook, flush async | `triggerFeedback('9780306406157')` | `Toast.show` called with `{ type: 'success', text1: 'ISBN Scanned', text2: '9780306406157', position: 'bottom', visibilityTime: 2000 }` |
| 4 | fires all three feedback channels on each call | Render hook, flush async | Call `triggerFeedback` twice with different ISBNs | Each mock called exactly twice |
| 5 | preloads sound on mount | Render hook, flush async | (mount) | `Audio.Sound.createAsync` called once |
| 6 | unloads sound on unmount | Render hook, flush async, then unmount | (unmount) | Mock `unloadAsync` called |

#### Describe: `session counter behavior`

| # | Test Name | Setup | Action | Assertion |
|---|-----------|-------|--------|-----------|
| 7 | increments on unique scans | Render `useIsbnScanner` with counting callback | `processBarcode` ISBN A, then ISBN B | Callback called twice |
| 8 | does not increment on duplicate within cooldown | Render `useIsbnScanner` with counting callback | `processBarcode` same ISBN twice immediately | Callback called once |
| 9 | increments when same ISBN rescanned after cooldown | Render `useIsbnScanner` with counting callback, mock `Date.now` | Scan, advance time past cooldown, scan again | Callback called twice |

## 6. Implementation Order

1. **Set up the test file** — Create `__tests__/scanFeedback.test.ts` with the `@jest-environment jsdom` docblock and all `jest.mock(...)` declarations for `expo-haptics`, `expo-av`, and `react-native-toast-message`.

2. **Implement `useScanFeedback` describe block** — Write tests 1–6 covering haptic invocation, sound playback, toast parameters, all-channels-fire verification, sound preload on mount, and sound unload on unmount.

3. **Implement `session counter behavior` describe block** — Write tests 7–9 covering counter increment on unique scans, no increment on cooldown duplicates, and increment after cooldown expiry.

4. **Run tests and verify** — Execute `npx jest __tests__/scanFeedback.test.ts` to confirm all tests pass. Also run `npx jest` to confirm no existing tests are broken.

## 7. Verification Commands

```bash
# Run only the new test file
npx jest __tests__/scanFeedback.test.ts

# Run all tests to ensure nothing is broken
npx jest
```

## 8. Design Deviations

**Deviation 1: Session counter tests use `useIsbnScanner` hook instead of testing `ScannerScreen` state directly**

- **Parent spec requires:** "Counter starts at 0", "Counter increments by 1 on each unique ISBN scan", "Counter does NOT increment on duplicate scans"
- **Why direct approach is problematic:** Testing `ScannerScreen`'s `useState`-based `scanCount` would require rendering the full screen component, which depends on `react-native-vision-camera`, `@react-navigation/native`, and other native modules that cannot run in a jsdom test environment without extensive mocking. The existing test convention in this project (see `useIsbnScanner.test.ts`, `ScanCounterBadge.test.tsx`) tests hooks and components in isolation rather than full screen renders.
- **Alternative chosen:** Test the session counter's increment/non-increment behavior through the `useIsbnScanner` hook with a counting callback, which mirrors exactly how `ScannerScreen.handleIsbnScanned` works (`triggerFeedback` + `setScanCount(prev => prev + 1)`). The deduplication logic that prevents counter increments on cooldown-blocked scans lives in `useIsbnScanner`, so testing the hook's callback invocation pattern directly validates the counter behavior. The `ScanCounterBadge` rendering is already covered by the existing `ScanCounterBadge.test.tsx`.

**Deviation 2: Toggle constant verification is behavioral rather than direct constant inspection**

- **Parent spec requires:** "Verify the constants are set to `true` as hardcoded values (no settings context dependency)"
- **Why direct approach is problematic:** The constants `hapticEnabled`, `soundEnabled`, `toastEnabled`, and `duplicateWarningEnabled` are module-scoped (`const`) inside `hooks/useScanFeedback.ts` and are not exported. They cannot be imported or inspected directly from a test file.
- **Alternative chosen:** Verify behaviorally that all three feedback channels fire when `triggerFeedback` is called (proving all toggles are `true`). Additionally, verify there are no context dependencies by confirming `useScanFeedback` renders successfully without any context providers wrapping it — the `renderHook` call uses no wrapper, proving the hook has no context dependency.