Now I have a complete picture of the codebase. Let me produce the implementation plan.

## 1. Deliverables

- **`__tests__/screens/ScannerScreen.integration.test.tsx`** (create) — End-to-end integration test file that verifies the full scanner-storage pipeline: persistence wiring, in-memory set hydration and sync, duplicate detection with setting toggled on/off, feedback pipeline integrity, and error resilience. Any bugs discovered during test authoring will be fixed in the relevant source files.
- **Any files from t01–t04** (modify, only if bugs are discovered) — Bug fixes in `screens/ScannerScreen.tsx`, `storage/scanRepository.ts`, `utils/duplicateWarning.ts`, or existing test files, as needed based on verification findings.

## 2. Dependencies

No new packages or external dependencies are required. All verification uses the existing test infrastructure:

- `jest` (v29) with `ts-jest` transform
- `@testing-library/react` (v16) for rendering
- `jest-environment-jsdom` (v30) for DOM simulation
- Existing mocks for `react-native`, `react-navigation`, and all component/hook dependencies follow the established patterns from t01–t04 test files

## 3. Implementation Details

### `__tests__/screens/ScannerScreen.integration.test.tsx`

**Purpose:** Verify all Phase 3 exit criteria are met through a single comprehensive integration test file that exercises the full scanner-storage pipeline end-to-end.

**Exports:** None (test file only).

**Key Logic:**

The test file follows the identical mock setup pattern established by sibling test files (`ScannerScreen.hydration.test.tsx`, `ScannerScreen.persist.test.tsx`, `ScannerScreen.duplicate.test.tsx`, `ScannerScreen.duplicateIndicator.test.tsx`), using:
- `/** @jest-environment jsdom */` directive
- `capturedOnIsbnScanned` variable to capture the `handleIsbnScanned` callback from the `useIsbnScanner` mock
- `mockIsDuplicateWarningEnabled` to toggle the duplicate warning setting
- `mockToastShow` to verify toast calls
- `mockTriggerFeedback` to verify feedback calls
- Standard mocks for all components, hooks, and native modules

**Test scenarios (mapped from task spec verification scenarios):**

1. **Persistence check (spec scenario 1):** Scan an ISBN → verify `addScan` is called → verify `triggerFeedback` fires → verify `scanCount` increments (via `ScanCounterBadge` props capture). Then re-render with hydrated storage containing that ISBN → verify `getAllScans` returns it.

2. **In-memory set sync (spec scenario 2):** Hydrate with ISBN "A" → scan ISBN "A" with duplicate warning enabled → verify flagged as duplicate (no `addScan`, no `triggerFeedback`, `Toast.show` with `type: 'error'`). Then re-render with empty storage (simulating deletion from History) → scan ISBN "A" again → verify treated as new (calls `addScan`, calls `triggerFeedback`).

3. **Duplicate setting ON (spec scenario 3):** Hydrate with an existing ISBN → enable duplicate warning → scan that ISBN → verify duplicate indicator (`Toast.show` with `type: 'error'`, `text1: 'Already Scanned'`) → verify `addScan` is NOT called.

4. **Duplicate setting OFF (spec scenario 4):** Hydrate with an existing ISBN → disable duplicate warning → scan that ISBN → verify normal flow (calls `triggerFeedback`, calls `addScan`) → verify no duplicate toast.

5. **Feedback pipeline intact (spec scenario 6):** Scan a new ISBN → verify `triggerFeedback` is called with the ISBN → verify `addScan` is called → verify `scanCount` increments via captured badge count.

6. **Error resilience (spec scenario 7):** Mock `addScan` to return `false` → scan an ISBN → verify app does not crash (component renders) → verify `triggerFeedback` still fires → verify the ISBN is NOT added to the in-memory set (subsequent scan of same ISBN with duplicate warning enabled still calls `addScan`).

**Note on spec scenarios 1 and 2:** The verification scenarios describe physical device flows (restart app, navigate between screens). In unit tests, these are simulated by: (a) re-rendering `ScannerScreen` with updated `getAllScans` mocks to simulate data surviving a restart, and (b) re-rendering to simulate re-hydration after deletion. The `useFocusEffect` mock calls its callback synchronously, simulating a focus event.

**Note on spec scenario 5 (session cooldown):** The session cooldown is handled entirely within `useIsbnScanner`, which is mocked in all test files. The cooldown behavior is tested in `useIsbnScanner`'s own unit tests. In integration tests, `capturedOnIsbnScanned` directly invokes the `handleIsbnScanned` callback (bypassing `processBarcode`), so cooldown is out of scope for this file. This is consistent with all sibling tests.

## 4. API Contracts

N/A — This task creates integration tests only. No new APIs, exports, or interfaces are introduced.

## 5. Test Plan

### Test Setup

- **Environment:** `jsdom` (via `/** @jest-environment jsdom */` pragma)
- **Rendering:** `@testing-library/react` (`render`, `act`)
- **Mock pattern:** Identical to sibling test files — all RN modules, navigation, hooks, components, and Toast are mocked. `useIsbnScanner` captures `onIsbnScanned` callback. `isDuplicateWarningEnabled` is controllable via `mockIsDuplicateWarningEnabled`.
- **beforeEach:** `jest.clearAllMocks()`, reset `capturedOnIsbnScanned`, reset `capturedBadgeCount`, reset `mockIsDuplicateWarningEnabled` to `true`
- **afterEach:** `jest.restoreAllMocks()`

### Per-Test Specification

**describe: 'ScannerScreen integration'**

1. **`it('persists scanned ISBN via addScan and increments scan count')`**
   - Setup: `getAllScans` returns `[]`, `addScan` returns `true`
   - Action: Render, invoke `capturedOnIsbnScanned('9780306406157')`
   - Assert: `addScan` called with `'9780306406157'`, `mockTriggerFeedback` called with `'9780306406157'`, `capturedBadgeCount` is `1`

2. **`it('hydrates in-memory set and detects duplicate on re-hydration')`**
   - Setup: `getAllScans` returns `[{ id: 'x', isbn: '9780306406157', timestamp: '...' }]`
   - Action: Render, invoke `capturedOnIsbnScanned('9780306406157')`
   - Assert: `addScan` NOT called, `mockTriggerFeedback` NOT called, `mockToastShow` called with `type: 'error'`

3. **`it('treats ISBN as new after re-hydration with empty storage')`**
   - Setup: First render with `getAllScans` returning ISBN "A". Second render (via `cleanup` + re-render) with `getAllScans` returning `[]`
   - Action: On second render, invoke `capturedOnIsbnScanned` with ISBN "A"
   - Assert: `addScan` called, `triggerFeedback` called

4. **`it('shows duplicate indicator when duplicate warning ON and ISBN in history')`**
   - Setup: `getAllScans` returns existing ISBN, `mockIsDuplicateWarningEnabled` returns `true`
   - Action: Scan the existing ISBN
   - Assert: `mockToastShow` called with `{ type: 'error', text1: 'Already Scanned', text2: <isbn> }`, `addScan` NOT called

5. **`it('allows re-scan when duplicate warning OFF even if ISBN in history')`**
   - Setup: `getAllScans` returns existing ISBN, `mockIsDuplicateWarningEnabled` returns `false`
   - Action: Scan the existing ISBN
   - Assert: `addScan` called, `triggerFeedback` called, no duplicate toast

6. **`it('fires triggerFeedback and persists for new ISBN (feedback pipeline intact)')`**
   - Setup: `getAllScans` returns `[]`, `addScan` returns `true`
   - Action: Scan a new ISBN
   - Assert: `triggerFeedback` called with ISBN, `addScan` called with ISBN, `capturedBadgeCount` is `1`, no duplicate toast

7. **`it('does not crash and still fires feedback when addScan fails')`**
   - Setup: `getAllScans` returns `[]`, `addScan` returns `false`
   - Action: Scan an ISBN
   - Assert: Component renders without error, `triggerFeedback` called, `addScan` called

8. **`it('does not add ISBN to in-memory set when addScan fails')`**
   - Setup: `getAllScans` returns `[]`, `addScan` returns `false` for first call, then `true` for subsequent
   - Action: Scan ISBN "A" (fails), then scan ISBN "A" again with duplicate warning on
   - Assert: Second scan still calls `addScan` (ISBN not in set), `triggerFeedback` fires both times

## 6. Implementation Order

1. **Create `__tests__/screens/ScannerScreen.integration.test.tsx`** — Write the complete integration test file with all mock setup and test cases specified above.
2. **Run all tests** — Execute `npx jest` to run the full test suite including the new integration tests and all sibling tests from t01–t04.
3. **Fix any bugs** — If any tests fail due to bugs in source files from t01–t04, fix those files and re-run.
4. **Run lint** — Execute `npx expo lint` to verify no lint errors were introduced.

## 7. Verification Commands

```bash
# Run only the new integration test file
npx jest __tests__/screens/ScannerScreen.integration.test.tsx --verbose

# Run all ScannerScreen tests (integration + sibling tests from t01-t04) to confirm no regressions
npx jest __tests__/screens/ScannerScreen --verbose

# Run the full test suite
npx jest --verbose

# Lint check
npx expo lint
```

## 8. Design Deviations

**Deviation: Session cooldown verification (spec scenario 5)**

- **Parent spec requires:** "Session cooldown still works: Scan the same barcode twice rapidly (within cooldown window) → verify the second scan is silently ignored regardless of the duplicate warning setting"
- **Why this is problematic:** The session cooldown is implemented entirely within `useIsbnScanner` (the `processBarcode` function checks `recentScans` map against `SCAN_COOLDOWN_MS`). In the established test architecture across all t01–t04 tests, `useIsbnScanner` is mocked and the `onIsbnScanned` callback is captured directly via `capturedOnIsbnScanned`. This means `processBarcode` is never exercised in `ScannerScreen` tests — calls go directly to `handleIsbnScanned`, bypassing cooldown logic entirely. Testing cooldown here would require either (a) not mocking `useIsbnScanner`, which would pull in the real `isbn` utils and break the isolated component test pattern, or (b) testing it in `useIsbnScanner`'s own test file (where it belongs architecturally).
- **Alternative chosen:** The session cooldown is verified as working by the existing `useIsbnScanner` unit tests (which are part of Milestone 2). The integration test file verifies that the `handleIsbnScanned` callback (everything downstream of cooldown) integrates correctly with the storage layer and duplicate detection. This is consistent with all sibling test files in Phase 3.