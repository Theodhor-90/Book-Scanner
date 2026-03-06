# Task t04 Implementation Plan — Connect scanner feedback to settings

## 1. Overview

Wire the existing scanner feedback system (`hooks/useScanFeedback.ts`) and duplicate warning logic (`screens/ScannerScreen.tsx`) to read from the `SettingsContext` instead of hardcoded flags. Remove the now-unnecessary `utils/duplicateWarning.ts` stub file. Update all affected test files to mock `contexts/SettingsContext` instead of `utils/duplicateWarning`.

**Scope**: 3 source files modified/deleted, 6 test files updated.

## 2. File-by-File Change Specifications

### 2.1 `hooks/useScanFeedback.ts` — Modified

**Current state** (59 lines): Four hardcoded boolean flags at the top (`hapticEnabled`, `soundEnabled`, `toastEnabled`, `duplicateWarningEnabled`). The `triggerFeedback` callback reads these flags to conditionally fire haptics, sound, and toast.

**Changes:**

1. **Remove lines 6–9** — delete all four hardcoded flags:
   ```ts
   // DELETE these lines:
   const hapticEnabled = true;
   const soundEnabled = true;
   const toastEnabled = true;
   const duplicateWarningEnabled = true;
   ```

2. **Add import** for `useSettings` from `../contexts/SettingsContext`.

3. **Add `useRef` import** (already imported on line 1, no change needed).

4. **Inside `useScanFeedback` function body**, before the existing `soundRef` declaration, add:
   ```ts
   const { hapticFeedback, scanSound } = useSettings();
   const settingsRef = useRef({ hapticFeedback, scanSound });
   settingsRef.current = { hapticFeedback, scanSound };
   ```
   The ref is assigned on every render (not inside a `useEffect`) so it always holds the latest values. This is intentional — writing to a ref during render is safe and avoids a stale-closure race condition that a `useEffect` would introduce.

5. **Modify `triggerFeedback` callback** — replace the three conditional blocks:
   ```ts
   const triggerFeedback = useCallback((isbn: string) => {
     if (settingsRef.current.hapticFeedback) {
       Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
     }

     if (settingsRef.current.scanSound && soundRef.current) {
       soundRef.current.replayAsync();
     }

     Toast.show({
       type: 'success',
       text1: 'ISBN Scanned',
       text2: isbn,
       position: 'bottom',
       visibilityTime: 2000,
     });
   }, []);
   ```
   Key points:
   - Haptic guard reads `settingsRef.current.hapticFeedback` instead of removed `hapticEnabled`
   - Sound guard reads `settingsRef.current.scanSound` instead of removed `soundEnabled`
   - Toast call is now **unconditional** — the `if (toastEnabled)` guard is removed because the master plan has no toast toggle setting
   - The dependency array remains `[]` — stable callback identity is preserved because all dynamic values are read from refs

**Result**: File goes from 59 lines to ~57 lines. No new exports. The `duplicateWarningEnabled` flag removal is clean — it was dead code in this file (duplicate logic lives in `ScannerScreen.tsx`).

### 2.2 `screens/ScannerScreen.tsx` — Modified

**Current state** (87 lines): Imports `isDuplicateWarningEnabled` from `../utils/duplicateWarning` and calls it in `handleIsbnScanned` to guard the duplicate check.

**Changes:**

1. **Remove import** on line 9:
   ```ts
   // DELETE:
   import { isDuplicateWarningEnabled } from '../utils/duplicateWarning';
   ```

2. **Add import** for `useSettings`:
   ```ts
   import { useSettings } from '../contexts/SettingsContext';
   ```

3. **Inside `ScannerScreen` function body**, after the existing `useScanFeedback()` call (line 17), add:
   ```ts
   const { duplicateWarning } = useSettings();
   ```

4. **Modify `handleIsbnScanned`** — replace `isDuplicateWarningEnabled()` with `duplicateWarning`:
   ```ts
   const handleIsbnScanned = useCallback((isbn: string) => {
     if (duplicateWarning && historyIsbnSetRef.current.has(isbn)) {
       duplicateScanIdRef.current += 1;
       setLastDuplicate({ isbn, scanId: duplicateScanIdRef.current });
       return;
     }
     setLastDuplicate(null);
     triggerFeedback(isbn);
     setScanCount(prev => prev + 1);
     addScan(isbn).then((success) => {
       if (success) {
         historyIsbnSetRef.current.add(isbn);
       }
     });
   }, [triggerFeedback, duplicateWarning]);
   ```
   Note: `duplicateWarning` is added to the `useCallback` dependency array because it is a boolean state value read directly (not via a ref). This is correct — `handleIsbnScanned` should re-create when the toggle changes so the guard uses the current value. The `useIsbnScanner` hook downstream receives the new callback reference, which is acceptable because `processBarcode` is a stable ref-based function that does not re-register frame processors.

**Result**: File remains ~87 lines. One import swapped, one function call replaced, one dependency array updated.

### 2.3 `utils/duplicateWarning.ts` — Deleted

**Current state** (7 lines): A stub function `isDuplicateWarningEnabled()` that always returns `true`, with a comment saying it will be replaced by M4 Phase 1 settings context.

**Action**: Delete the entire file. Its sole consumer (`ScannerScreen.tsx`) is updated in section 2.2 above to read from `useSettings()` instead.

### 2.4 `__tests__/scanFeedback.test.ts` — Modified (test mock update)

**Current state** (169 lines): Tests `useScanFeedback` by rendering the hook directly via `renderHook`. Currently the hook does not call `useSettings()`, so no settings mock exists.

**Changes:**

1. **Add a `jest.mock` for `../contexts/SettingsContext`** before the imports, after the existing mock blocks (after line 28):
   ```ts
   jest.mock('../contexts/SettingsContext', () => ({
     useSettings: () => ({
       hapticFeedback: true,
       scanSound: true,
       duplicateWarning: true,
     }),
   }));
   ```
   This provides default-on settings so all existing tests (which expect haptics, sound, and toast to fire) continue to pass unchanged.

2. **No test case changes** — all six existing tests in the `useScanFeedback` describe block and all three in the `session counter behavior` block remain identical. The mock returns defaults that match the previous hardcoded flags.

### 2.5 `__tests__/screens/ScannerScreen.duplicate.test.tsx` — Modified (test mock update)

**Current state** (186 lines): Mocks `../../utils/duplicateWarning` with `mockIsDuplicateWarningEnabled` to control duplicate warning behavior per test.

**Changes:**

1. **Replace the `duplicateWarning` mock** — remove lines 7–11:
   ```ts
   // DELETE:
   const mockIsDuplicateWarningEnabled = jest.fn().mockReturnValue(true);
   jest.mock('../../utils/duplicateWarning', () => ({
     isDuplicateWarningEnabled: () => mockIsDuplicateWarningEnabled(),
   }));
   ```

2. **Add a mutable settings mock** in its place:
   ```ts
   const mockSettings = {
     hapticFeedback: true,
     scanSound: true,
     duplicateWarning: true,
     setHapticFeedback: jest.fn(),
     setScanSound: jest.fn(),
     setDuplicateWarning: jest.fn(),
   };

   jest.mock('../../contexts/SettingsContext', () => ({
     useSettings: () => mockSettings,
   }));
   ```

3. **Update `beforeEach`** — replace `mockIsDuplicateWarningEnabled.mockReturnValue(true)` with `mockSettings.duplicateWarning = true`.

4. **Update test cases** that set `mockIsDuplicateWarningEnabled.mockReturnValue(false)` — change to `mockSettings.duplicateWarning = false`. Affected tests:
   - "calls addScan and feedback when duplicate warning disabled even if ISBN in history" (line 123): replace `mockIsDuplicateWarningEnabled.mockReturnValue(false)` with `mockSettings.duplicateWarning = false`

5. **No assertion changes** — all `expect` calls remain identical because the behavioral contract is unchanged.

### 2.6 `__tests__/screens/ScannerScreen.integration.test.tsx` — Modified (test mock update)

**Current state** (264 lines): Same `duplicateWarning` mock pattern as duplicate.test.tsx.

**Changes:**

1. **Replace the `duplicateWarning` mock** (lines 7–11) with the same `mockSettings` + `jest.mock('../../contexts/SettingsContext')` pattern from section 2.5.

2. **Update `beforeEach`** — replace `mockIsDuplicateWarningEnabled.mockReturnValue(true)` with `mockSettings.duplicateWarning = true`.

3. **Update test cases** that set `mockIsDuplicateWarningEnabled.mockReturnValue(false)`:
   - "allows re-scan when duplicate warning OFF even if ISBN in history" (line 176): replace with `mockSettings.duplicateWarning = false`

4. **Update test cases** that set `mockIsDuplicateWarningEnabled.mockReturnValue(true)`:
   - "shows duplicate indicator when duplicate warning ON and ISBN in history" (line 152): replace with `mockSettings.duplicateWarning = true` (already the default, but keeping explicit for clarity)
   - "does not add ISBN to in-memory set when addScan fails" (line 238): replace with `mockSettings.duplicateWarning = true`

### 2.7 `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx` — Modified (test mock update)

**Current state** (203 lines): Same `duplicateWarning` mock pattern.

**Changes:**

1. **Replace the `duplicateWarning` mock** (lines 7–11) with the same `mockSettings` + `jest.mock('../../contexts/SettingsContext')` pattern.

2. **Update `beforeEach`** — replace `mockIsDuplicateWarningEnabled.mockReturnValue(true)` with `mockSettings.duplicateWarning = true`.

3. **Update test case** "does not show duplicate toast when duplicate warning is disabled" (line 122): replace `mockIsDuplicateWarningEnabled.mockReturnValue(false)` with `mockSettings.duplicateWarning = false`.

### 2.8 `__tests__/screens/ScannerScreen.persist.test.tsx` — Modified (test mock update)

**Current state** (154 lines): Does NOT mock `utils/duplicateWarning`. Currently works because `ScannerScreen` imports `isDuplicateWarningEnabled` which returns `true`, and the tests only scan new ISBNs (no duplicates), so the guard passes through.

**Changes:**

1. **Add a `jest.mock` for `../../contexts/SettingsContext`** after the existing mock blocks (after line 58):
   ```ts
   jest.mock('../../contexts/SettingsContext', () => ({
     useSettings: () => ({
       hapticFeedback: true,
       scanSound: true,
       duplicateWarning: true,
       setHapticFeedback: jest.fn(),
       setScanSound: jest.fn(),
       setDuplicateWarning: jest.fn(),
     }),
   }));
   ```
   Without this mock, `useSettings()` would throw `"useSettings must be used within a SettingsProvider"` because the test renders `<ScannerScreen />` without wrapping it in `<SettingsProvider>`.

2. **No test case changes** — all five existing tests remain identical.

### 2.9 `__tests__/screens/ScannerScreen.hydration.test.tsx` — Modified (test mock update)

**Current state** (120 lines): Does NOT mock `utils/duplicateWarning`. Same situation as persist.test.tsx — currently works because the stub returns `true` and tests don't exercise duplicate-specific paths.

**Changes:**

1. **Add a `jest.mock` for `../../contexts/SettingsContext`** after the existing mock blocks (after line 51):
   ```ts
   jest.mock('../../contexts/SettingsContext', () => ({
     useSettings: () => ({
       hapticFeedback: true,
       scanSound: true,
       duplicateWarning: true,
       setHapticFeedback: jest.fn(),
       setScanSound: jest.fn(),
       setDuplicateWarning: jest.fn(),
     }),
   }));
   ```

2. **No test case changes** — all four existing tests remain identical.

## 3. Step-by-Step Implementation Order

1. **Modify `hooks/useScanFeedback.ts`** — Remove hardcoded flags, add `useSettings` import and ref pattern, make toast unconditional.
2. **Modify `screens/ScannerScreen.tsx`** — Swap `isDuplicateWarningEnabled` import for `useSettings`, update `handleIsbnScanned` guard and dependency array.
3. **Delete `utils/duplicateWarning.ts`** — Remove the stub file entirely.
4. **Update `__tests__/scanFeedback.test.ts`** — Add `SettingsContext` mock.
5. **Update `__tests__/screens/ScannerScreen.duplicate.test.tsx`** — Replace `duplicateWarning` mock with `mockSettings` pattern.
6. **Update `__tests__/screens/ScannerScreen.integration.test.tsx`** — Same mock replacement.
7. **Update `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`** — Same mock replacement.
8. **Update `__tests__/screens/ScannerScreen.persist.test.tsx`** — Add `SettingsContext` mock.
9. **Update `__tests__/screens/ScannerScreen.hydration.test.tsx`** — Add `SettingsContext` mock.
10. **Run TypeScript compilation** — `npx tsc --noEmit` to verify no type errors.
11. **Run full test suite** — `npx jest` to verify all tests pass.

Steps 1–3 are the source changes. Steps 4–9 are test mock updates. Steps 10–11 are verification.

## 4. Design Decisions

### 4.1 Ref pattern for settings in `useScanFeedback`

The `settingsRef` is assigned directly during render (`settingsRef.current = { hapticFeedback, scanSound }`) rather than inside a `useEffect`. This is safe because writing to a ref is a side-effect-free operation (it doesn't cause re-renders or trigger lifecycle events). The benefit is that the ref is always up-to-date by the time `triggerFeedback` reads it — a `useEffect` would defer the update to after paint, creating a brief window where the ref holds stale values.

### 4.2 `duplicateWarning` in dependency array (not ref)

In `ScannerScreen.tsx`, `duplicateWarning` is included in `handleIsbnScanned`'s dependency array rather than stored in a ref. This is intentional: `handleIsbnScanned` needs to capture the current toggle value, and recreating the callback when the toggle changes is acceptable because `useIsbnScanner` assigns the callback to a ref internally (`onScanRef.current = callback`) rather than registering it as a frame processor callback directly. There is no performance concern.

### 4.3 Toast is unconditional

The master plan's Settings screen defines three toggles: haptic feedback, scan sound, duplicate ISBN warning. There is no toast toggle. The previous hardcoded `toastEnabled = true` flag was an implementation artifact. Removing it and making the toast call unconditional aligns with the spec.

### 4.4 Mock shape includes setter functions

The `mockSettings` object in test files includes `setHapticFeedback`, `setScanSound`, and `setDuplicateWarning` as `jest.fn()` stubs even though no test exercises them. This is necessary because `useSettings()` returns a `SettingsContextValue` that includes these setters, and TypeScript would error if they were missing from the mock return type.

## 5. Testing Strategy

### 5.1 Test files requiring mock changes

| Test file | Current mock | Required change |
|---|---|---|
| `__tests__/scanFeedback.test.ts` | None (hook didn't use settings) | Add `jest.mock('../contexts/SettingsContext')` returning all-true defaults |
| `__tests__/screens/ScannerScreen.duplicate.test.tsx` | `jest.mock('../../utils/duplicateWarning')` | Replace with `jest.mock('../../contexts/SettingsContext')` using mutable `mockSettings` object |
| `__tests__/screens/ScannerScreen.integration.test.tsx` | `jest.mock('../../utils/duplicateWarning')` | Replace with `jest.mock('../../contexts/SettingsContext')` using mutable `mockSettings` object |
| `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx` | `jest.mock('../../utils/duplicateWarning')` | Replace with `jest.mock('../../contexts/SettingsContext')` using mutable `mockSettings` object |
| `__tests__/screens/ScannerScreen.persist.test.tsx` | None (no duplicate warning mock) | Add `jest.mock('../../contexts/SettingsContext')` returning all-true defaults |
| `__tests__/screens/ScannerScreen.hydration.test.tsx` | None (no duplicate warning mock) | Add `jest.mock('../../contexts/SettingsContext')` returning all-true defaults |

### 5.2 Why tests pass after changes

- **`scanFeedback.test.ts`**: The mock returns `hapticFeedback: true` and `scanSound: true`, so all existing assertions (haptics fire, sound fires, toast fires) remain valid. The toast is now unconditional but was also unconditional before (since `toastEnabled` was hardcoded to `true`).
- **`duplicate.test.tsx`**: Tests that set `mockIsDuplicateWarningEnabled(false)` now set `mockSettings.duplicateWarning = false` — same logical effect. The duplicate guard in `handleIsbnScanned` reads `duplicateWarning` from `useSettings()` instead of calling `isDuplicateWarningEnabled()`, but the mock controls the value identically.
- **`integration.test.tsx`**: Same pattern as `duplicate.test.tsx`.
- **`duplicateIndicator.test.tsx`**: Same pattern.
- **`persist.test.tsx`**: Tests scan new ISBNs (no duplicates). The mock returns `duplicateWarning: true` but since no ISBN is in history, the guard passes through. Behavior unchanged.
- **`hydration.test.tsx`**: Tests only verify `getAllScans` is called and the component renders. No scan callbacks are invoked. The mock prevents the `useSettings` throw.

### 5.3 No new test cases needed

The task spec does not call for new test cases — only source file modifications and one file deletion. All existing tests validate the same behavioral contracts after the mock infrastructure swap.

## 6. Verification Commands

```bash
# TypeScript compilation check
npx tsc --noEmit

# Run all tests
npx jest

# Run specific test suites affected by this task
npx jest __tests__/scanFeedback.test.ts
npx jest __tests__/screens/ScannerScreen.duplicate.test.tsx
npx jest __tests__/screens/ScannerScreen.integration.test.tsx
npx jest __tests__/screens/ScannerScreen.duplicateIndicator.test.tsx
npx jest __tests__/screens/ScannerScreen.persist.test.tsx
npx jest __tests__/screens/ScannerScreen.hydration.test.tsx

# Verify deleted file no longer exists
test ! -f utils/duplicateWarning.ts && echo "PASS: file deleted" || echo "FAIL: file still exists"

# Verify no imports of deleted module remain
grep -r "duplicateWarning" --include="*.ts" --include="*.tsx" utils/ && echo "FAIL" || echo "PASS: no references in utils/"
grep -r "utils/duplicateWarning" --include="*.ts" --include="*.tsx" . && echo "FAIL: import still exists" || echo "PASS: no imports of deleted module"
```

## 7. Deliverables Summary

| File | Action | Purpose |
|---|---|---|
| `hooks/useScanFeedback.ts` | Modified | Remove 4 hardcoded flags; read `hapticFeedback`/`scanSound` from `useSettings()` via ref pattern; make toast unconditional |
| `screens/ScannerScreen.tsx` | Modified | Replace `isDuplicateWarningEnabled()` import/call with `useSettings()` read for `duplicateWarning` |
| `utils/duplicateWarning.ts` | Deleted | Stub replaced by settings context — no consumers remain |
| `__tests__/scanFeedback.test.ts` | Modified | Add `SettingsContext` mock returning all-true defaults |
| `__tests__/screens/ScannerScreen.duplicate.test.tsx` | Modified | Replace `duplicateWarning` mock with mutable `mockSettings` pattern |
| `__tests__/screens/ScannerScreen.integration.test.tsx` | Modified | Replace `duplicateWarning` mock with mutable `mockSettings` pattern |
| `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx` | Modified | Replace `duplicateWarning` mock with mutable `mockSettings` pattern |
| `__tests__/screens/ScannerScreen.persist.test.tsx` | Modified | Add `SettingsContext` mock returning all-true defaults |
| `__tests__/screens/ScannerScreen.hydration.test.tsx` | Modified | Add `SettingsContext` mock returning all-true defaults |

## 8. Design Deviations

**Deviation 1: Additional test file modifications not listed in the task spec**

- **What the task spec requires:** The task spec lists three deliverables: modified `hooks/useScanFeedback.ts`, modified `screens/ScannerScreen.tsx`, and deleted `utils/duplicateWarning.ts`. It does not mention test file modifications.
- **Why the spec's scope is insufficient:** After `ScannerScreen.tsx` is changed to call `useSettings()` instead of importing `isDuplicateWarningEnabled()`, every test file that renders `<ScannerScreen />` will fail because `useSettings()` throws when called outside a `SettingsProvider`. Five test files render `ScannerScreen` directly: `duplicate.test.tsx`, `integration.test.tsx`, `duplicateIndicator.test.tsx`, `persist.test.tsx`, and `hydration.test.tsx`. Three of them already mock `utils/duplicateWarning` and must switch to mocking `contexts/SettingsContext`. Two of them (`persist`, `hydration`) don't mock `duplicateWarning` but will now fail without a `useSettings` mock. Additionally, `scanFeedback.test.ts` renders the `useScanFeedback` hook which now calls `useSettings()` internally.
- **Alternative chosen:** Update all six test files to mock `contexts/SettingsContext`, which is the minimum change required to maintain a green test suite after the source changes. No new test cases are added — only mock infrastructure is updated to match the new import graph.