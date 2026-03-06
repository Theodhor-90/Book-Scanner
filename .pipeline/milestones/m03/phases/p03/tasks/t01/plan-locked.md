Good, the `useFocusEffect` usage is at line 49, confirming the feedback. Now I have all the context needed to produce the revised plan.

## 1. Deliverables

- `screens/ScannerScreen.tsx` (modify) — Add a `useRef<Set<string>>` for the in-memory ISBN set and a hydration effect that calls `getAllScans()` on mount/focus, populating the set with all persisted ISBNs
- `__tests__/screens/ScannerScreen.hydration.test.tsx` — Unit tests verifying the hydration logic: set is populated from storage on mount, handles empty storage, handles storage errors gracefully

## 2. Dependencies

- `getAllScans()` from `storage/scanRepository.ts` — already available from Phase 1
- `ScanRecord` type from `types/scan.ts` — already available from Phase 1
- `useFocusEffect` from `@react-navigation/native` — already installed (`@react-navigation/native` ^7.1.33)
- No new packages required.

## 3. Implementation Details

### `screens/ScannerScreen.tsx`

**New imports:**
- `useRef` (already imported via `{ useCallback, useState }` — add `useRef`)
- `useFocusEffect` from `@react-navigation/native`
- `getAllScans` from `../storage/scanRepository`

**New ref:**
```typescript
const historyIsbnSetRef = useRef<Set<string>>(new Set());
```
This stores the in-memory ISBN set. A `useRef` is used (not `useState`) because the set is consumed imperatively inside the `handleIsbnScanned` callback and should not trigger re-renders when updated.

**Hydration effect:**
```typescript
useFocusEffect(
  useCallback(() => {
    let cancelled = false;
    (async () => {
      try {
        const records = await getAllScans();
        if (!cancelled) {
          historyIsbnSetRef.current = new Set(records.map(r => r.isbn));
        }
      } catch {
        if (!cancelled) {
          historyIsbnSetRef.current = new Set();
        }
      }
    })();
    return () => { cancelled = true; };
  }, [])
);
```

Key details:
- Uses `useFocusEffect` (not `useEffect`) so the set re-hydrates when the user navigates back to the Scanner tab — this keeps it in sync with any deletions made on the History screen
- Extracts the `isbn` field from each `ScanRecord` and builds a `Set<string>`
- On error, initializes with an empty set and does not crash (errors are already logged inside `getAllScans()`)
- Uses a `cancelled` flag to avoid updating the ref after the screen loses focus or unmounts
- The set replaces entirely on each hydration (not additive) to stay accurate after deletions

**Ref accessibility:**
The `historyIsbnSetRef` is declared at the component scope and will be accessible to `handleIsbnScanned` and any future duplicate-checking logic added in subsequent tasks (t02, t03). No further wiring is needed in this task — subsequent tasks will read from `historyIsbnSetRef.current`.

### `__tests__/screens/ScannerScreen.hydration.test.tsx`

**Mocks:**
- Mock `../storage/scanRepository` — control `getAllScans()` return value
- Mock `@react-navigation/native` — provide `useFocusEffect` that immediately invokes the callback, and `useIsFocused` returning `true`
- Mock `../hooks/useCameraPermissionFlow` — return `{ permissionStatus: 'granted' }`
- Mock `../hooks/useScanFeedback` — return `{ triggerFeedback: jest.fn() }`
- Mock `../components/CameraViewfinder` — simple View stub
- Mock `../components/PermissionDeniedFallback` — simple View stub
- Mock `../components/ScanCounterBadge` — simple View stub
- Mock `react-native-toast-message` — simple View stub

**Test approach:**
Since `historyIsbnSetRef` is internal to the component and not directly observable from the outside, tests verify behavior indirectly:
1. Confirm `getAllScans()` is called when the component mounts (via the focus effect)
2. Confirm `getAllScans()` errors do not cause the component to crash
3. Confirm the component renders without error after hydration with populated storage data

The test file uses `@jest-environment jsdom` directive and `render` from `@testing-library/react`.

## 4. API Contracts

N/A — this task modifies an internal component; no REST/HTTP or public API surface is introduced.

**Internal contract for subsequent tasks:** `historyIsbnSetRef.current` is a `Set<string>` containing all ISBNs from persisted history after hydration. Tasks t02 and t03 will read from this ref to check duplicates and update it after persisting new scans.

## 5. Test Plan

| Test | What it verifies |
|------|-----------------|
| `getAllScans` is called on mount | Hydration effect invokes `getAllScans()` when the scanner screen mounts/focuses |
| Component renders after hydration with records | Given `getAllScans()` returns scan records, the component mounts without error |
| Component renders after hydration with empty storage | Given `getAllScans()` returns `[]`, the component mounts without error |
| Component does not crash on `getAllScans` failure | Given `getAllScans()` rejects with an error, the component still renders and does not throw |

**Test setup:**
- Jest environment: `jsdom` (directive at top of file)
- Render the `ScannerScreen` component using `render` from `@testing-library/react`
- Assert `getAllScans` was called using `expect(getAllScans).toHaveBeenCalled()`
- For error case, mock `getAllScans` to reject and verify no unhandled error

## 6. Implementation Order

1. `screens/ScannerScreen.tsx` — Add `useRef` for ISBN set, add `useFocusEffect` hydration, add `getAllScans` import
2. `__tests__/screens/ScannerScreen.hydration.test.tsx` — Write tests verifying hydration behavior

## 7. Verification Commands

```bash
npx jest __tests__/screens/ScannerScreen.hydration.test.tsx
npx jest
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation: Using `useFocusEffect` instead of only `useEffect`**

- The task spec says "Use a `useEffect` or `useFocusEffect` hook to trigger hydration when the scanner screen mounts or comes into focus" — both are permitted.
- `useFocusEffect` is chosen because it re-hydrates the set each time the user navigates back to the Scanner tab. This is important because the user may delete records on the History screen; without re-hydration on focus, the in-memory set would be stale and out of sync with storage. The History screen already uses `useFocusEffect` for the same reason (see `screens/HistoryScreen.tsx:49`), establishing a consistent pattern in the codebase.
- This is explicitly allowed by the task spec's wording ("mounts or comes into focus") and aligns with phase-level design decision #1 ("hydrated into an in-memory Set on app launch or scanner screen focus").

No other deviations from the task or phase spec.