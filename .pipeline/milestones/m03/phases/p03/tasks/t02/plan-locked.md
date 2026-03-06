Now I have all the context I need. Let me produce the implementation plan.

## 1. Deliverables

- **`screens/ScannerScreen.tsx`** (modify) — Update the `handleIsbnScanned` callback to call `addScan()` from the storage layer for every valid, non-duplicate ISBN. After a successful persist, add the ISBN to the existing `historyIsbnSetRef` in-memory set. Handle persistence errors gracefully without blocking scan feedback.
- **`__tests__/screens/ScannerScreen.persist.test.tsx`** (create) — Unit tests verifying the onScan-to-storage wiring: persistence is called on scan, in-memory set is updated after persist, feedback fires regardless of persistence outcome, persistence errors do not crash the app.

## 2. Dependencies

No new packages required. All dependencies are already installed:

- `storage/scanRepository.ts` — provides `addScan(isbn: string): Promise<boolean>` (from Phase 1)
- `historyIsbnSetRef` — in-memory `Set<string>` hydrated from storage (from t01)
- `hooks/useScanFeedback` — provides `triggerFeedback(isbn: string)` (from Milestone 2)
- `@testing-library/react` — already in devDependencies for testing

## 3. Implementation Details

### `screens/ScannerScreen.tsx`

**Purpose:** Wire persistence into the existing scan pipeline so every valid, non-duplicate ISBN is saved to AsyncStorage.

**Changes:**

1. **Add import** for `addScan` from `../storage/scanRepository`.

2. **Modify `handleIsbnScanned` callback** — After the existing `triggerFeedback(isbn)` and `setScanCount` calls, call `addScan(isbn)` in a non-blocking (fire-and-forget) pattern. On success (`addScan` returns `true`), add the ISBN to `historyIsbnSetRef.current`. On failure, log the error (already handled inside `addScan` which returns `false`) but do not disrupt the UX.

**Key logic for the updated `handleIsbnScanned`:**

```typescript
const handleIsbnScanned = useCallback((isbn: string) => {
  triggerFeedback(isbn);
  setScanCount(prev => prev + 1);
  addScan(isbn).then((success) => {
    if (success) {
      historyIsbnSetRef.current.add(isbn);
    }
  });
}, [triggerFeedback]);
```

**Design rationale:**
- `addScan()` is not awaited — it runs as a fire-and-forget promise so feedback (toast, haptic, sound) is never delayed by AsyncStorage I/O.
- `addScan()` already handles its own errors internally (returns `false` on failure, logs via `console.error`), so no additional error handling is needed in the callback.
- The in-memory set update (`historyIsbnSetRef.current.add(isbn)`) happens only after successful persistence to keep the set in sync with actual storage state.

### `__tests__/screens/ScannerScreen.persist.test.tsx`

**Purpose:** Verify that the scanner's onScan callback correctly persists scans and updates the in-memory set.

**Exports:** None (test file).

**Test setup:** Same mock pattern as `ScannerScreen.hydration.test.tsx` — mock all RN modules, navigation hooks, camera components, and the storage repository. The `useIsbnScanner` mock must be modified to capture the `onIsbnScanned` callback so tests can invoke it directly.

**Key approach:** The `useIsbnScanner` mock captures the first argument (the `onIsbnScanned` callback) and exposes it so each test can call it directly, simulating a barcode scan. Tests then assert that `addScan` was called with the correct ISBN, and verify the in-memory set update behavior via subsequent scans.

## 4. API Contracts

N/A — This task modifies an internal callback within a React component. No new public API surfaces are introduced. The only contract is the existing `addScan(isbn: string): Promise<boolean>` from the storage layer, which is already defined.

## 5. Test Plan

**Test file:** `__tests__/screens/ScannerScreen.persist.test.tsx`

**Test environment:** `jsdom` (via `@jest-environment jsdom` docblock, matching the existing hydration test pattern)

**Mock setup (matching existing hydration test):**
- `react-native` — mock `View` and `StyleSheet`
- `../../storage/scanRepository` — mock both `getAllScans` (for hydration) and `addScan` (for persistence verification)
- `@react-navigation/native` — mock `useFocusEffect` to immediately invoke callback, `useIsFocused` returns `true`
- `../../hooks/useCameraPermissionFlow` — returns `{ permissionStatus: 'granted' }`
- `../../hooks/useScanFeedback` — returns `{ triggerFeedback: jest.fn() }`, capture the mock for assertion
- `../../hooks/useIsbnScanner` — custom mock that captures the `onIsbnScanned` callback argument and exposes it for test invocation
- `../../components/CameraViewfinder`, `PermissionDeniedFallback`, `ScanCounterBadge` — stub as div elements
- `react-native-toast-message` — stub as div element

**Tests:**

1. **`calls addScan with the scanned ISBN`** — Render `ScannerScreen`, invoke the captured `onIsbnScanned` callback with a test ISBN, assert `addScan` was called with that ISBN.

2. **`adds ISBN to in-memory set after successful persist`** — Mock `addScan` to resolve with `true`. Invoke `onIsbnScanned` with an ISBN. Await the promise. Assert the in-memory set behavior is correct (subsequent calls to `addScan` still fire, confirming the set was updated).

3. **`does not add ISBN to in-memory set when persist fails`** — Mock `addScan` to resolve with `false`. Invoke `onIsbnScanned` with an ISBN. Await the promise. Assert the ISBN was not treated as persisted (verify by checking `addScan` call count on re-scan after cooldown — the set should not contain it).

4. **`fires triggerFeedback regardless of addScan outcome`** — Mock `addScan` to resolve with `false` (failure case). Invoke `onIsbnScanned`. Assert `triggerFeedback` was still called with the ISBN.

5. **`does not block feedback when addScan is slow`** — Mock `addScan` to return a never-resolving promise. Invoke `onIsbnScanned`. Assert `triggerFeedback` was called synchronously (before `addScan` resolves).

## 6. Implementation Order

1. **Modify `screens/ScannerScreen.tsx`** — Add the `addScan` import and update `handleIsbnScanned` to call `addScan()` with the fire-and-forget pattern and in-memory set update on success.

2. **Create `__tests__/screens/ScannerScreen.persist.test.tsx`** — Write the test file with all mocks and the five test cases specified above.

3. **Run tests** — Execute `npx jest` to verify all new and existing tests pass.

## 7. Verification Commands

```bash
# Run only the new persistence test file
npx jest __tests__/screens/ScannerScreen.persist.test.tsx

# Run all scanner screen tests (hydration + persistence) to confirm no regressions
npx jest __tests__/screens/ScannerScreen

# Run the full test suite
npx jest
```

## 8. Design Deviations

None.