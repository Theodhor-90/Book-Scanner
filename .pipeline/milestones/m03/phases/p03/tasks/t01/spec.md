# Task: Hydrate in-memory ISBN set from storage

## Objective

On scanner screen mount (or app launch), load all persisted scan records from AsyncStorage via the storage layer's `getAllScans()` method and populate an in-memory `Set<string>` of ISBNs. This set enables O(1) full-history duplicate lookups during the scanning flow.

## Deliverables

- An in-memory `Set<string>` that is populated with every ISBN from the persisted scan history when the scanner screen mounts or gains focus
- The set must be accessible to the onScan callback and duplicate detection logic within the scanner screen component

## Files to Create or Modify

- `src/screens/ScannerScreen.tsx` (or equivalent scanner screen component) — add state/ref for the in-memory ISBN set and a hydration effect that calls `getAllScans()` on mount/focus
- Imports from the storage layer repository module created in Phase 1 (e.g., `src/storage/scanRepository.ts`) — uses `getAllScans()` to retrieve all persisted scan records

## Implementation Details

- Use a `useEffect` or `useFocusEffect` hook to trigger hydration when the scanner screen mounts or comes into focus
- Store the ISBN set in a `useRef` (not `useState`) to avoid unnecessary re-renders — the set is used imperatively during scan callbacks
- Extract the ISBN field from each scan record returned by `getAllScans()` and add it to the Set
- Handle errors from `getAllScans()` gracefully — if storage read fails, initialize with an empty set and log the error (do not crash the app)
- The set must be ready before scans begin so that duplicate checks against full history are accurate from the first scan

## Dependencies

- **Phase 1 (Storage Layer)** — The `getAllScans()` method from the scan repository must be available and functional
- No dependencies on other tasks within this phase — this is the first task

## Verification Criteria

1. When the scanner screen mounts, `getAllScans()` is called and the in-memory set is populated with all previously persisted ISBNs
2. The set correctly reflects the full persisted history (count matches the number of unique ISBNs in storage)
3. If `getAllScans()` fails, the app does not crash and the set is initialized as empty
4. The set is accessible for use by subsequent tasks (onScan persistence, duplicate checking)