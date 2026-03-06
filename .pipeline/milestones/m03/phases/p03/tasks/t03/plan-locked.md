Now I have a complete picture of the codebase state, the feedback, and what needs to change. Let me produce the revised plan.

## 1. Deliverables

- **`utils/duplicateWarning.ts`** (create) — A single-export module containing `isDuplicateWarningEnabled(): boolean` that returns `true` (stub until M4 Phase 1 introduces the real settings context). Extracted into its own module so that `jest.mock` can intercept calls from within `ScannerScreen.tsx`.
- **`screens/ScannerScreen.tsx`** (modify) — Import `isDuplicateWarningEnabled` from `utils/duplicateWarning.ts`. Update `handleIsbnScanned` to implement layered deduplication: after a scan passes the existing in-session cooldown (handled by `useIsbnScanner`), call `isDuplicateWarningEnabled()` and check the in-memory `historyIsbnSetRef` set. If both are truthy, flag the scan as a history duplicate (skip `addScan()`, skip `triggerFeedback`, do not increment `scanCount`, set `lastDuplicateIsbn` state). If either is falsy, proceed with existing logic (triggerFeedback, scanCount increment, addScan). Add `lastDuplicateIsbn` state as the duplicate flag interface for t04.
- **`__tests__/screens/ScannerScreen.duplicate.test.tsx`** (create) — Unit tests verifying the full-history duplicate detection logic across both setting states.

## 2. Dependencies

No new packages or external dependencies are required. This task builds on:

- `historyIsbnSetRef` in-memory Set (hydrated by t01)
- `addScan()` persistence wiring (implemented by t02)
- `useIsbnScanner` hook providing in-session cooldown deduplication (Milestone 2)
- `useScanFeedback` hook providing `triggerFeedback` (Milestone 2)
- `duplicateWarningEnabled` constant in `hooks/useScanFeedback.ts` — currently hardcoded to `true` (will be superseded by the new `utils/duplicateWarning.ts` module)

## 3. Implementation Details

### `utils/duplicateWarning.ts` (create)

**Purpose:** Provide a mockable function that returns the duplicate warning setting value. Extracted into its own module file so that `jest.mock('../../utils/duplicateWarning', ...)` intercepts calls made from within `ScannerScreen.tsx` — this avoids the Jest limitation where `jest.spyOn` on a module's export cannot intercept internal calls to the same function within that module.

**Full contents:**

```ts
/**
 * Returns whether full-history duplicate warning is enabled.
 * Stub: always returns true. Will be replaced by M4 Phase 1 settings context.
 */
export function isDuplicateWarningEnabled(): boolean {
  return true;
}
```

### `screens/ScannerScreen.tsx` (modify)

**Purpose:** Add the full-history duplicate checking layer to `handleIsbnScanned`.

**Current state (after t01 + t02):** The `handleIsbnScanned` callback unconditionally calls `triggerFeedback(isbn)`, increments `scanCount`, and calls `addScan(isbn)`. It does not check whether the ISBN already exists in `historyIsbnSetRef`.

**Changes:**

1. **Add import.** At the top of the file, add:
   ```ts
   import { isDuplicateWarningEnabled } from '../utils/duplicateWarning';
   ```

2. **Add `lastDuplicateIsbn` state.** Inside the component, after the existing `useState` declarations:
   ```ts
   const [lastDuplicateIsbn, setLastDuplicateIsbn] = useState<string | null>(null);
   ```

3. **Update `handleIsbnScanned`.** Replace the current callback body with the layered deduplication logic:
   ```ts
   const handleIsbnScanned = useCallback((isbn: string) => {
     if (isDuplicateWarningEnabled() && historyIsbnSetRef.current.has(isbn)) {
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

**Exports/interfaces:** No new exports from this module. The `lastDuplicateIsbn` state is internal to the component and will be consumed by t04 within the same component's JSX.

### `__tests__/screens/ScannerScreen.duplicate.test.tsx` (create)

**Purpose:** Verify the full-history duplicate checking logic.

**Mock setup:** Identical to `ScannerScreen.persist.test.tsx` with one addition: mock `utils/duplicateWarning` to control the setting.

```ts
/**
 * @jest-environment jsdom
 */

let capturedOnIsbnScanned: ((isbn: string) => void) | null = null;

const mockIsDuplicateWarningEnabled = jest.fn().mockReturnValue(true);

jest.mock('../../utils/duplicateWarning', () => ({
  isDuplicateWarningEnabled: () => mockIsDuplicateWarningEnabled(),
}));
```

By wrapping the mock in an arrow function that delegates to `mockIsDuplicateWarningEnabled`, each test can call `mockIsDuplicateWarningEnabled.mockReturnValue(false)` to switch the setting off. The remaining mocks (react-native, @react-navigation/native, hooks, components, toast) are identical to `ScannerScreen.persist.test.tsx`.

**Test cases:**

1. **`skips addScan and feedback when duplicate warning enabled and ISBN in history`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' }]`
   - `mockIsDuplicateWarningEnabled.mockReturnValue(true)`
   - Render, then invoke `capturedOnIsbnScanned('9780306406157')`
   - Assert: `addScan` NOT called, `triggerFeedback` NOT called

2. **`calls addScan and feedback when duplicate warning enabled and ISBN NOT in history`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' }]`
   - `mockIsDuplicateWarningEnabled.mockReturnValue(true)`
   - Invoke `capturedOnIsbnScanned('9780131103627')` (different ISBN)
   - Assert: `addScan` called with `'9780131103627'`, `triggerFeedback` called with `'9780131103627'`

3. **`calls addScan and feedback when duplicate warning disabled even if ISBN in history`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' }]`
   - `mockIsDuplicateWarningEnabled.mockReturnValue(false)`
   - Invoke `capturedOnIsbnScanned('9780306406157')`
   - Assert: `addScan` called with `'9780306406157'`, `triggerFeedback` called with `'9780306406157'`

4. **`clears lastDuplicateIsbn when scanning a new ISBN after a duplicate`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' }]`
   - `mockIsDuplicateWarningEnabled.mockReturnValue(true)`
   - Render, invoke `capturedOnIsbnScanned('9780306406157')` (duplicate — triggers duplicate branch)
   - Assert: `addScan` NOT called, `triggerFeedback` NOT called
   - Then invoke `capturedOnIsbnScanned('9780131103627')` (new ISBN — triggers normal branch)
   - Assert: `addScan` called with `'9780131103627'`, `triggerFeedback` called with `'9780131103627'` — confirming the component transitions correctly from duplicate state back to normal scan flow

5. **`does not increment scanCount when duplicate is detected`**
   - `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '2026-01-01T00:00:00.000Z' }]`
   - `mockIsDuplicateWarningEnabled.mockReturnValue(true)`
   - Render, invoke `capturedOnIsbnScanned('9780306406157')` (duplicate)
   - Then invoke `capturedOnIsbnScanned('9780131103627')` (new — increments count to 1)
   - Assert: `ScanCounterBadge` mock receives `count={1}` (not 2), confirming the duplicate scan did not increment the counter
   - To observe this: modify the `ScanCounterBadge` mock to capture received props:
     ```ts
     let capturedBadgeCount: number | undefined;
     jest.mock('../../components/ScanCounterBadge', () => {
       const React = require('react');
       return (props: { count: number }) => {
         capturedBadgeCount = props.count;
         return React.createElement('div');
       };
     });
     ```

## 4. API Contracts

N/A — This task modifies internal component logic with no external API surface.

**Internal contract for t04:**

- `lastDuplicateIsbn: string | null` — React state in `ScannerScreen`. When non-null, indicates that the most recent scan was identified as a history duplicate and t04 should display the visual indicator. When `null`, the most recent scan was not a duplicate (either it was new, or no scan has occurred).

## 5. Test Plan

See Section 3 (`__tests__/screens/ScannerScreen.duplicate.test.tsx`) for the full test specification. Summary of the 5 test cases:

| # | Test | Setting | ISBN in history? | Expected |
|---|------|---------|-----------------|----------|
| 1 | Duplicate detected | enabled | yes | no addScan, no feedback |
| 2 | New ISBN with setting enabled | enabled | no | addScan + feedback called |
| 3 | Setting disabled bypasses check | disabled | yes | addScan + feedback called |
| 4 | Duplicate→new transition | enabled | first yes, then no | first: no calls; second: addScan + feedback |
| 5 | scanCount not incremented on duplicate | enabled | first yes, then no | badge count is 1, not 2 |

## 6. Implementation Order

1. **Create `utils/duplicateWarning.ts`** — the one-line stub function in its own module for mockability.
2. **Add import and `lastDuplicateIsbn` state** to `screens/ScannerScreen.tsx`.
3. **Update `handleIsbnScanned`** in `ScannerScreen.tsx` — add the full-history duplicate check using `isDuplicateWarningEnabled()` and `historyIsbnSetRef.current.has(isbn)`. When duplicate detected: set `lastDuplicateIsbn`, return early (skip feedback, scanCount, persistence). When not duplicate: clear `lastDuplicateIsbn`, proceed with existing logic.
4. **Create `__tests__/screens/ScannerScreen.duplicate.test.tsx`** — write all 5 test cases following the sibling test file patterns plus the `utils/duplicateWarning` mock.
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

### Deviation 1: Separate `utils/duplicateWarning.ts` module instead of settings context/hook import

- **Parent spec requires:** "Read the duplicate warning setting from the settings context/hook (created in Milestone 2 or Milestone 4 Phase 1)"
- **Why problematic:** No settings context or hook exists in the codebase. The setting is currently a hardcoded `const` in `hooks/useScanFeedback.ts` (line 9: `const duplicateWarningEnabled = true`). Creating a full settings context is out of scope for this task (that's M4 Phase 1). Importing the constant from `useScanFeedback.ts` would create an odd coupling, and the constant is not exported.
- **Alternative chosen:** Create `utils/duplicateWarning.ts` with a single exported function `isDuplicateWarningEnabled()` that returns `true`. This approach: (a) matches the existing codebase pattern of hardcoded boolean stubs, (b) is trivially replaceable when M4 Phase 1 introduces the real settings context, (c) lives in a separate module file which makes it properly mockable via `jest.mock` — solving the Jest limitation where `jest.spyOn` on a module export cannot intercept internal calls within the same module, and (d) adds only one tiny file (3 lines of logic).

### Deviation 2: `lastDuplicateIsbn` state as the duplicate flag interface for t04

- **Parent spec requires:** "mark the scan as a 'history duplicate'" and "the duplicate flag is available for the visual indicator in t04"
- **Why clarification needed:** The spec doesn't prescribe a specific mechanism for the flag. A React `useState` is the natural choice within a component — it triggers re-renders so t04 can conditionally render the visual indicator based on its value.
- **Alternative chosen:** `const [lastDuplicateIsbn, setLastDuplicateIsbn] = useState<string | null>(null)` — when non-null, a history duplicate was just detected. t04 will read this state to show/hide its visual indicator. This is the minimal, idiomatic React approach.