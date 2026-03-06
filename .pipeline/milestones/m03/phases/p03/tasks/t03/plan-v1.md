Now I have a complete picture. Let me produce the plan.

## 1. Deliverables

- **`screens/ScannerScreen.tsx`** (modify) — Update `handleIsbnScanned` to implement layered deduplication: after a scan passes the existing in-session cooldown (handled by `useIsbnScanner`), check the in-memory `historyIsbnSetRef` set when `duplicateWarningEnabled` is `true`. If the ISBN is found and the setting is enabled, flag the scan as a history duplicate (skip `addScan()`, do not trigger normal feedback). If the setting is disabled, treat the scan as new regardless of history. The duplicate flag must be accessible for t04 to show a visual indicator.
- **`__tests__/screens/ScannerScreen.duplicate.test.tsx`** (create) — Unit tests verifying the full-history duplicate detection logic: duplicate detected when setting is enabled and ISBN exists in history, duplicate not detected when setting is disabled, duplicate not detected for ISBN not in history, `addScan()` is skipped for history duplicates, normal feedback fires only for non-duplicates.

## 2. Dependencies

No new packages or external dependencies are required. This task builds on:

- `historyIsbnSetRef` in-memory Set (hydrated by t01)
- `addScan()` persistence wiring (implemented by t02)
- `useIsbnScanner` hook providing in-session cooldown deduplication (Milestone 2)
- `useScanFeedback` hook providing `triggerFeedback` (Milestone 2)
- The `duplicateWarningEnabled` constant in `hooks/useScanFeedback.ts` — currently hardcoded to `true`

## 3. Implementation Details

### `screens/ScannerScreen.tsx`

**Purpose:** Add the full-history duplicate checking layer to `handleIsbnScanned`.

**Current state (after t01 + t02):** The `handleIsbnScanned` callback unconditionally calls `triggerFeedback(isbn)`, increments `scanCount`, and calls `addScan(isbn)`. It does not check whether the ISBN already exists in `historyIsbnSetRef`.

**Changes:**

1. **Import a duplicate-warning-enabled flag.** The project does not yet have a settings context. The current pattern in `useScanFeedback.ts` is a module-level constant `const duplicateWarningEnabled = true`. Follow the same pattern: reference a module-level constant or import from a shared location. Since t04 (the visual indicator task) needs to know when a duplicate is flagged, the cleanest approach within the current codebase convention is to keep the check in `ScannerScreen.tsx` using a local constant (matching the `useScanFeedback.ts` pattern). When M4 Phase 1 introduces the settings context, these constants will be replaced.

   Add at the top of `ScannerScreen.tsx`:
   ```ts
   const DUPLICATE_WARNING_ENABLED = true;
   ```

2. **Update `handleIsbnScanned` to implement layered duplicate checking.** The callback should:
   - Check if `DUPLICATE_WARNING_ENABLED` is `true` AND `historyIsbnSetRef.current.has(isbn)` is `true`.
   - If both are true: the scan is a **history duplicate**. Do NOT call `triggerFeedback(isbn)`. Do NOT call `addScan(isbn)`. Do NOT increment `scanCount`. Instead, set a flag/state that t04 can use to show the duplicate visual indicator. For now (before t04), this means simply returning early or setting state. The most minimal approach that exposes the flag for t04: add a `useState` for `lastDuplicateIsbn` (or similar), set it when a duplicate is detected, and let t04 read it.
   - If either condition is false: proceed with existing logic (triggerFeedback, scanCount increment, addScan).

3. **Expose duplicate flag for t04.** Add state:
   ```ts
   const [lastDuplicateIsbn, setLastDuplicateIsbn] = useState<string | null>(null);
   ```
   When a history duplicate is detected, call `setLastDuplicateIsbn(isbn)`. This state will be consumed by t04 to show the visual indicator. The state is set but not yet rendered (t04's job).

**Updated `handleIsbnScanned` logic:**
```ts
const handleIsbnScanned = useCallback((isbn: string) => {
  if (DUPLICATE_WARNING_ENABLED && historyIsbnSetRef.current.has(isbn)) {
    setLastDuplicateIsbn(isbn);
    return;
  }
  setLastDuplicateIsbn(null);
  triggerFeedback(isbn);
  setScanCount(prev => prev + 1);
  addScan(isbn).then((success) => {
    if (success) {
      historyIsbnSetRef.current.add(isbn);
    }
  });
}, [triggerFeedback]);
```

**Exports/interfaces:** No new exports. The `lastDuplicateIsbn` state is internal to the component and will be used by t04 within the same component's JSX.

### `__tests__/screens/ScannerScreen.duplicate.test.tsx`

**Purpose:** Verify the full-history duplicate checking logic.

**Test setup:** Follow the identical mock patterns from `ScannerScreen.persist.test.tsx`:
- Mock `react-native`, `@react-navigation/native`, all hooks, all components, `react-native-toast-message`
- Capture the `onIsbnScanned` callback via the `useIsbnScanner` mock
- Mock `getAllScans` to return records that pre-populate `historyIsbnSetRef` during hydration
- Mock `addScan` to track calls

**Key mechanism for controlling `DUPLICATE_WARNING_ENABLED`:** Since it's a module-level constant in `ScannerScreen.tsx`, tests will need to control it. Two approaches:
- **Approach A (preferred):** Export the constant and use `jest.spyOn` or re-mock the module. However, since it's a `const`, this is tricky.
- **Approach B:** Make it an exported mutable variable or a function. But that over-engineers.
- **Approach C (simplest, matching codebase conventions):** Extract the setting into a tiny hook or exported function (e.g., `useDuplicateWarningSetting()` or `getDuplicateWarningSetting()`) that returns the boolean. Mock that in tests. This is minimal and testable.

**Revised approach:** To keep the implementation testable without over-engineering, extract the setting read into a small exported function in `ScannerScreen.tsx` (or a shared location). The cleanest option matching the project's style: create a simple `hooks/useSettings.ts` with a `useDuplicateWarning` hook that returns `{ duplicateWarningEnabled: boolean }`. This is a stub that returns `true` and will be replaced by M4 Phase 1's real settings context. The hook makes the setting mockable in tests.

**Actually, re-evaluating scope:** The task spec says "Read the duplicate warning setting from the settings context/hook (created in Milestone 2 or Milestone 4 Phase 1)." The codebase currently has NO settings hook — the setting is hardcoded in `useScanFeedback.ts` as `const duplicateWarningEnabled = true`. Creating a new `useSettings` hook would be adding a file not specified in the task spec's deliverables. 

**Final approach:** Use the simplest pattern that works: define `DUPLICATE_WARNING_ENABLED` as a module-level `let` (not `const`) exported from `ScannerScreen.tsx` so tests can reassign it. This is a single-line export that adds no extra files.

Wait — even simpler: the test can control the behavior by controlling the **contents of `historyIsbnSetRef`** via `getAllScans` mock data. When `DUPLICATE_WARNING_ENABLED` is always `true` (hardcoded), the duplicate detection activates whenever the ISBN is in the set. To test the "setting disabled" path, we just need the constant to be `false`. Since we cannot easily mock a local constant, the pragmatic approach is:

**Use `jest.mock` to re-mock the entire `ScannerScreen` module's constant.** This doesn't work for inline constants.

**Actual final approach:** Export `DUPLICATE_WARNING_ENABLED` as a named export from `ScannerScreen.tsx`. In tests, use `jest.requireActual` and override. But this gets complex.

**Cleanest solution within scope:** Make `handleIsbnScanned` read the setting from a tiny exported getter function within `ScannerScreen.tsx`:

```ts
export function isDuplicateWarningEnabled(): boolean {
  return true; // Stub until M4 settings
}
```

Mock this function in tests via `jest.spyOn`. This is one function, no new files, fully testable.

## 4. API Contracts

N/A — This task modifies internal component logic with no external API surface.

**Internal contract for t04:**

- `lastDuplicateIsbn: string | null` — React state in `ScannerScreen`. When non-null, indicates that the most recent scan was identified as a history duplicate and t04 should display the visual indicator. When `null`, the most recent scan was not a duplicate.

## 5. Test Plan

### Test file: `__tests__/screens/ScannerScreen.duplicate.test.tsx`

**Environment:** `@jest-environment jsdom` (matching sibling test files)

**Setup:** Same mock structure as `ScannerScreen.persist.test.tsx`:
- Mock `react-native` (View as 'div')
- Mock `@react-navigation/native` (useFocusEffect invokes callback immediately, useIsFocused returns true)
- Mock `storage/scanRepository` — `getAllScans` returns configurable records, `addScan` tracks calls
- Mock `hooks/useCameraPermissionFlow` — returns `'granted'`
- Mock `hooks/useScanFeedback` — returns mock `triggerFeedback`
- Mock `hooks/useIsbnScanner` — captures `onIsbnScanned` callback
- Mock all child components (CameraViewfinder, PermissionDeniedFallback, ScanCounterBadge, react-native-toast-message)
- **Additionally:** Mock/spy on `isDuplicateWarningEnabled` from `ScannerScreen.tsx` to control the setting

**Test cases:**

1. **`skips addScan and feedback when duplicate warning enabled and ISBN in history`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '...' }]`
   - `isDuplicateWarningEnabled` returns `true`
   - Render, then invoke `capturedOnIsbnScanned('9780306406157')`
   - Assert: `addScan` NOT called, `triggerFeedback` NOT called

2. **`calls addScan and feedback when duplicate warning enabled and ISBN NOT in history`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '...' }]`
   - `isDuplicateWarningEnabled` returns `true`
   - Invoke `capturedOnIsbnScanned('9780131103627')` (different ISBN)
   - Assert: `addScan` called with `'9780131103627'`, `triggerFeedback` called

3. **`calls addScan and feedback when duplicate warning disabled even if ISBN in history`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '...' }]`
   - `isDuplicateWarningEnabled` returns `false`
   - Invoke `capturedOnIsbnScanned('9780306406157')`
   - Assert: `addScan` called with `'9780306406157'`, `triggerFeedback` called

4. **`does not persist duplicate when setting enabled (addScan not called)`**
   - Same setup as test 1 but explicitly verify `addScan` has `toHaveBeenCalledTimes(0)`

5. **`sets lastDuplicateIsbn state for history duplicate`**
   - This is harder to observe directly from outside the component. Verify indirectly: when a duplicate is scanned, the component does NOT crash and `triggerFeedback` is NOT called (confirming the duplicate branch was taken). The actual rendering of the indicator is t04's concern. Alternatively, if we can observe state via a test-id or re-render behavior, do so. Given current conventions (no test-ids in ScannerScreen), this test confirms the branch is taken by asserting `addScan` and `triggerFeedback` are not called.

## 6. Implementation Order

1. **Add `isDuplicateWarningEnabled` exported function** to `screens/ScannerScreen.tsx` — a one-line getter returning `true` (stub for M4 settings). This makes the setting mockable in tests.

2. **Add `lastDuplicateIsbn` state** to `ScannerScreen` component — `useState<string | null>(null)`.

3. **Update `handleIsbnScanned`** in `ScannerScreen.tsx` — add the full-history duplicate check using `isDuplicateWarningEnabled()` and `historyIsbnSetRef.current.has(isbn)`. When duplicate detected: set `lastDuplicateIsbn`, skip feedback and persistence. When not duplicate: clear `lastDuplicateIsbn`, proceed with existing logic.

4. **Create `__tests__/screens/ScannerScreen.duplicate.test.tsx`** — write all test cases following the sibling test file patterns.

5. **Run tests** to verify all pass.

## 7. Verification Commands

```bash
# Run only the new duplicate detection tests
npx jest __tests__/screens/ScannerScreen.duplicate.test.tsx --verbose

# Run all ScannerScreen tests to ensure no regressions
npx jest __tests__/screens/ScannerScreen --verbose

# Run the full test suite
npx jest --verbose

# TypeScript type check
npx tsc --noEmit
```

## 8. Design Deviations

### Deviation 1: Exported getter function instead of settings context/hook import

- **Parent spec requires:** "Read the duplicate warning setting from the settings context/hook (created in Milestone 2 or Milestone 4 Phase 1)"
- **Why problematic:** No settings context or hook exists in the codebase. The setting is currently a hardcoded `const` in `hooks/useScanFeedback.ts`. Creating a full settings context is out of scope for this task (that's M4 Phase 1). Importing the constant from `useScanFeedback.ts` would create an odd coupling, and it's not exported.
- **Alternative chosen:** Export a `isDuplicateWarningEnabled()` function from `ScannerScreen.tsx` that returns `true`. This matches the existing codebase pattern (hardcoded booleans in `useScanFeedback.ts`), keeps the change minimal, is easily mockable in tests, and will be trivially replaced when M4 Phase 1 introduces the real settings context. No new files are created.

### Deviation 2: `lastDuplicateIsbn` state as the duplicate flag interface for t04

- **Parent spec requires:** "mark the scan as a 'history duplicate'" and "the duplicate flag is available for the visual indicator in t04"
- **Why clarification needed:** The spec doesn't prescribe a specific mechanism for the flag. A React `useState` is the natural choice within a component — it triggers re-renders so t04 can conditionally render the visual indicator based on its value.
- **Alternative chosen:** `const [lastDuplicateIsbn, setLastDuplicateIsbn] = useState<string | null>(null)` — when non-null, a history duplicate was just detected. t04 will read this state to show/hide its visual indicator. This is the minimal, idiomatic React approach.