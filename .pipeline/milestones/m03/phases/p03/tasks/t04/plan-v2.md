Now I have full context. Let me produce the revised plan addressing both feedback issues:

1. **Consecutive duplicate scan edge case** — `lastDuplicateIsbn` won't re-trigger if the same ISBN is scanned twice consecutively because React skips re-renders for identical state values.
2. **`useEffect` import** — It is not currently imported; the plan incorrectly said "already partially imported."

## 1. Deliverables

- **`screens/ScannerScreen.tsx`** (modify) — Add a `useEffect` (newly imported) that watches a `lastDuplicate` state object for changes and calls `Toast.show()` with `type: 'error'` to display a distinct duplicate indicator. The state shape uses `{ isbn: string; scanId: number }` to ensure consecutive scans of the same duplicate ISBN each trigger a new toast.
- **`__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`** (create) — Unit tests verifying the duplicate visual indicator: `Toast.show` is called with the duplicate toast type when a history duplicate is detected, is NOT called for non-duplicate scans, is NOT called when the duplicate warning setting is disabled, fires again for consecutive scans of the same duplicate ISBN, and does not block continued scanning.

## 2. Dependencies

No new packages required. The implementation uses:
- `react-native-toast-message` (already installed at `^2.3.3`) — supports custom toast types via the `config` prop on the `<Toast />` instance, and `Toast.show()` accepts any string `type`
- `react-native` `View`, `Text`, `StyleSheet` (already available)

## 3. Implementation Details

### `screens/ScannerScreen.tsx`

**Purpose:** Display a visually distinct duplicate toast when a full-history duplicate is detected.

**Changes:**

1. **Add `useEffect` to imports** — The current import is `import { useCallback, useRef, useState } from 'react'`. Change it to `import { useCallback, useEffect, useRef, useState } from 'react'`. Note: `useEffect` is NOT currently imported and must be added.

2. **Replace `lastDuplicateIsbn` state with a `lastDuplicate` object state** — Change from:
   ```ts
   const [lastDuplicateIsbn, setLastDuplicateIsbn] = useState<string | null>(null);
   ```
   to:
   ```ts
   const duplicateScanIdRef = useRef(0);
   const [lastDuplicate, setLastDuplicate] = useState<{ isbn: string; scanId: number } | null>(null);
   ```
   **Rationale:** If the user scans the same duplicate ISBN twice consecutively, `setLastDuplicateIsbn(isbn)` would set the same string value both times. React skips re-renders when state values are identical, so the `useEffect` would not fire for the second scan. By including an auto-incrementing `scanId`, every call to the setter produces a new object reference with a unique `scanId`, guaranteeing React triggers a re-render and the `useEffect` fires for every duplicate detection — even consecutive ones of the same ISBN.

3. **Update `handleIsbnScanned` to use the new state shape** — In the duplicate detection branch (where `isDuplicateWarningEnabled() && historyIsbnSetRef.current.has(isbn)` is true), replace:
   ```ts
   setLastDuplicateIsbn(isbn);
   ```
   with:
   ```ts
   duplicateScanIdRef.current += 1;
   setLastDuplicate({ isbn, scanId: duplicateScanIdRef.current });
   ```
   In the non-duplicate branch, replace:
   ```ts
   setLastDuplicateIsbn(null);
   ```
   with:
   ```ts
   setLastDuplicate(null);
   ```

4. **Add `useEffect` for duplicate toast** — Add a `useEffect` that watches `lastDuplicate`. When it transitions from `null` to a non-null value, call `Toast.show()` with:
   - `type: 'error'` — the built-in error type renders with a red left border, which is visually distinct from the green `'success'` type used for normal scans
   - `text1: 'Already Scanned'`
   - `text2: lastDuplicate.isbn`
   - `position: 'bottom'`
   - `visibilityTime: 2000` (same as normal scan toast)

   ```ts
   useEffect(() => {
     if (lastDuplicate) {
       Toast.show({
         type: 'error',
         text1: 'Already Scanned',
         text2: lastDuplicate.isbn,
         position: 'bottom',
         visibilityTime: 2000,
       });
     }
   }, [lastDuplicate]);
   ```

   The `useEffect` dependency is `[lastDuplicate]`. The guard `if (lastDuplicate)` ensures the toast only fires when a duplicate is actually detected, not when the state is cleared to `null`. Because `lastDuplicate` is always a new object (due to the incrementing `scanId`), React always sees it as a changed dependency, even for consecutive scans of the same ISBN.

5. **No changes to `handleIsbnScanned` logic beyond the state setter calls** — The duplicate flag mechanism and early return are already established by t03.

**Exports:** No new exports. `ScannerScreen` remains the default export.

### `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`

**Purpose:** Verify the duplicate visual indicator behavior.

**Mock setup:** Same mock pattern as sibling test files (`ScannerScreen.duplicate.test.tsx`), with the addition of:
- Mock `react-native-toast-message` as a module that exposes both a default component (returning a React element) and a static `show` method as a `jest.fn()`, so that `Toast.show` calls can be asserted.

**Test cases:** See section 5.

## 4. API Contracts

N/A — No new API surface. The change is purely UI-facing (toast display triggered by internal state).

## 5. Test Plan

### Test file: `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`

**Test setup:**
- Same jsdom environment directive as sibling tests (`@jest-environment jsdom`)
- Same mock pattern: mock `react-native`, `scanRepository`, `@react-navigation/native`, `useCameraPermissionFlow`, `useScanFeedback`, `useIsbnScanner` (with callback capture), `CameraViewfinder`, `PermissionDeniedFallback`, `ScanCounterBadge`
- Mock `react-native-toast-message` as: a default export component (React.createElement('div')) with a static `show` property set to `jest.fn()`
- Mock `utils/duplicateWarning` with controllable `isDuplicateWarningEnabled`

**Tests:**

1. **`shows duplicate toast when a full-history duplicate is detected`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render `ScannerScreen`, then call `capturedOnIsbnScanned('9780306406157')`
   - Assert: `Toast.show` was called with an object containing `{ type: 'error', text1: 'Already Scanned', text2: '9780306406157' }`

2. **`does not show duplicate toast for non-duplicate scans`**
   - Setup: `getAllScans` returns `[]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render `ScannerScreen`, then call `capturedOnIsbnScanned('9780131103627')`
   - Assert: `Toast.show` was NOT called with `text1: 'Already Scanned'` (it may be called by `triggerFeedback` with `type: 'success'`, which is fine — assert no call matching `text1: 'Already Scanned'`)

3. **`does not show duplicate toast when duplicate warning is disabled`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `false`
   - Action: render `ScannerScreen`, then call `capturedOnIsbnScanned('9780306406157')`
   - Assert: `Toast.show` was NOT called with `text1: 'Already Scanned'`

4. **`shows duplicate toast on consecutive scans of the same duplicate ISBN`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render `ScannerScreen`, call `capturedOnIsbnScanned('9780306406157')`, clear mock, then call `capturedOnIsbnScanned('9780306406157')` a second time
   - Assert: `Toast.show` was called with `{ type: 'error', text1: 'Already Scanned', text2: '9780306406157' }` after the second scan as well (proving the consecutive-same-ISBN edge case is handled)

5. **`duplicate toast auto-dismisses and does not block continued scanning`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render, scan duplicate `'9780306406157'`, then scan new `'9780131103627'`
   - Assert: after the second scan, `triggerFeedback` is called with `'9780131103627'` (proving scanning continues), and `Toast.show` was called with `visibilityTime: 2000` for the duplicate (confirming auto-dismiss configuration)

## 6. Implementation Order

1. **Modify `screens/ScannerScreen.tsx`** — Add `useEffect` to the React import, replace `lastDuplicateIsbn` state with `lastDuplicate` object state and `duplicateScanIdRef`, update the two state setter calls in `handleIsbnScanned`, and add the `useEffect` that calls `Toast.show` for duplicates.
2. **Create `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`** — Write all five test cases using the established mock pattern.
3. **Run tests** — Verify all tests pass, including existing sibling tests (particularly `ScannerScreen.duplicate.test.tsx` which references `lastDuplicateIsbn` behavior) to confirm no regressions. If sibling tests reference the old `lastDuplicateIsbn` state by name, they should still work since they test the observable behavior (deduplication) rather than internal state naming.

## 7. Verification Commands

```bash
# Run only the new duplicate indicator test
npx jest __tests__/screens/ScannerScreen.duplicateIndicator.test.tsx --verbose

# Run all ScannerScreen tests to confirm no regressions
npx jest __tests__/screens/ScannerScreen --verbose

# Run the full test suite
npx jest --verbose

# TypeScript type-check
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation 1: Using built-in `'error'` toast type instead of a custom `'duplicate'` toast type with custom config**

- **What the task spec suggests:** "A toast with a different background color (e.g., amber/yellow warning vs. green success)" or "a new component for the duplicate indicator (e.g., `src/components/DuplicateToast.tsx` or a styled variant of the existing toast)"
- **Why a custom component/config is unnecessary:** `react-native-toast-message` ships with three built-in types: `'success'` (green), `'error'` (red), and `'info'` (blue). The existing scan feedback uses `'success'`. Using `'error'` for duplicates provides a clearly distinct visual treatment (red left border vs. green) with zero additional code — no custom config, no new component file. The task spec lists these as suggestions ("e.g.", "Possibly"), not requirements. The requirement is "visually distinct from the normal scan success toast", which `'error'` satisfies.
- **Alternative chosen:** Call `Toast.show({ type: 'error', text1: 'Already Scanned', text2: isbn })` directly. This is the simplest approach that satisfies the visual distinction requirement without introducing unnecessary files or complexity.