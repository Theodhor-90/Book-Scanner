# Task: Wire onScan to persist scan records

## Objective

Modify the scanner's existing onScan callback to call the storage layer's `addScan()` method for every valid, non-duplicate scan. After a successful persist, add the ISBN to the in-memory set so subsequent scans in the same session reflect the updated history.

## Deliverables

- The onScan callback persists each valid, non-duplicate scan record to AsyncStorage via `addScan()`
- The in-memory ISBN set (from t01) is updated after each successful persist
- Existing scan feedback pipeline (toast, haptic, sound) from Milestone 2 remains fully functional and is not disrupted

## Files to Create or Modify

- `src/screens/ScannerScreen.tsx` (or equivalent scanner screen component) — modify the onScan handler to call `addScan()` and update the in-memory set
- Imports from the storage layer repository module (e.g., `src/storage/scanRepository.ts`) — uses `addScan()` to persist new scan records

## Implementation Details

- Insert the `addScan()` call into the existing onScan pipeline after ISBN validation and the existing in-session cooldown deduplication from Milestone 2
- The call to `addScan()` should happen alongside (not replacing) the existing toast/haptic/sound feedback — persistence and feedback are parallel concerns
- Create a scan record with the required fields: ISBN (string), timestamp (ISO string or epoch), and unique id (e.g., UUID or timestamp-based)
- After `addScan()` resolves successfully, add the ISBN to the in-memory Set so that the full-history duplicate check (t03) will see it for subsequent scans
- Handle `addScan()` errors gracefully — if persistence fails, still allow the scan feedback to proceed (do not block the UX), but log the error
- Do not await `addScan()` synchronously if it would block the feedback pipeline — fire-and-forget with error handling, or use a non-blocking pattern

## Dependencies

- **t01 (Hydrate in-memory ISBN set)** — The in-memory set must exist and be hydrated so it can be updated after each persist
- **Phase 1 (Storage Layer)** — The `addScan()` method from the scan repository must be available
- **Milestone 2 (Scanning & Feedback)** — The existing onScan callback with validation, deduplication, and feedback must be in place

## Verification Criteria

1. Scanning a valid ISBN barcode creates a new scan record in AsyncStorage
2. The scan record contains a valid ISBN, timestamp, and unique id
3. After persisting, the ISBN is added to the in-memory set
4. Existing scan feedback (toast, haptic, sound) fires correctly and is not delayed or blocked by persistence
5. If `addScan()` fails, the error is handled gracefully without crashing the app or breaking the scan flow
6. Scanned ISBNs appear in the History screen (from Phase 2) after scanning