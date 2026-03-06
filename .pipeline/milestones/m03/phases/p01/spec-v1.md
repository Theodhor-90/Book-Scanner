# Phase 1: Storage Layer

## Goal

Build an AsyncStorage-backed storage layer that persists scan records (ISBN, timestamp, unique id) using a repository pattern with graceful error handling. This phase establishes the data foundation that the History screen (Phase 2) and scanner-storage integration (Phase 3) will consume.

## Design Decisions

1. **Single AsyncStorage key with JSON-serialized array** — All scan records are stored as a JSON array under one AsyncStorage key. This is appropriate for v1 scan volumes, avoids multi-key coordination complexity, and makes `clearAll` trivial. The trade-off is that every write re-serializes the full array, which is acceptable at expected v1 scale.

2. **Repository pattern as a plain module** — The repository is implemented as a set of exported async functions rather than a class or context provider. This keeps the storage layer decoupled from React's component tree and easily testable. React integration (context/hooks) is deferred to Phase 3 when the scanner needs to call into the repository.

3. **UUID for record ids** — Each scan record gets a unique id generated at creation time (using `expo-crypto`'s `randomUUID` or equivalent). This provides stable identity for individual record deletion without depending on ISBN (which can repeat) or timestamp (which could theoretically collide).

4. **ISO 8601 timestamp strings** — Timestamps are stored as ISO 8601 strings. This is human-readable in storage, sorts lexicographically for chronological ordering, and is trivially parseable by `Date` constructor for display formatting.

5. **Errors surfaced via return values, not thrown** — Repository functions catch AsyncStorage errors and return structured error information rather than throwing. This prevents uncaught exceptions from crashing the app while still giving callers enough information to respond (e.g., show an error message to the user).

## Tasks

1. **Define scan record type** — Create a TypeScript interface for the scan record containing `id` (string), `isbn` (string), and `timestamp` (ISO 8601 string). Export the type from a dedicated types file so it can be imported by the History screen and scanner integration in later phases.

2. **Implement repository module** — Create the repository module exporting four async functions:
   - `getAllScans()` — Reads the stored JSON array from AsyncStorage, parses it, and returns all scan records.
   - `addScan(record)` — Reads the current array, appends the new record, and writes the updated array back to AsyncStorage.
   - `deleteScan(id)` — Reads the current array, filters out the record matching the given id, and writes the filtered array back.
   - `clearAllScans()` — Removes the AsyncStorage key entirely.

3. **Add error handling** — Wrap all AsyncStorage operations in try/catch blocks. Return structured results (e.g., `{ success: true, data }` or `{ success: false, error }`) so callers can distinguish between success and failure without try/catch on their side.

4. **Write unit tests** — Test each repository function: adding a record and retrieving it, deleting a single record by id, clearing all records, handling a corrupted/missing storage key gracefully, and verifying that errors are returned (not thrown) when AsyncStorage operations fail.

## Exit Criteria

1. A TypeScript interface for scan records (id, isbn, timestamp) is defined and exported
2. `getAllScans()` returns all persisted scan records from AsyncStorage
3. `addScan(record)` appends a new record and persists it to AsyncStorage
4. `deleteScan(id)` removes a single record by id from AsyncStorage
5. `clearAllScans()` removes all scan records from AsyncStorage
6. Storage errors are caught and surfaced without crashing the app
7. Unit tests pass for all repository operations including error cases

## Dependencies

- **Milestone 1 (Foundation)** — Expo project with dev client builds and `@react-native-async-storage/async-storage` available
- **Milestone 2 (Scanning & Feedback)** — Defines the scan data (ISBN values) that this layer will persist
- No dependency on other M03 phases — this is the first phase in the milestone

## Artifacts

- `src/types/scan.ts` — TypeScript interface for scan records
- `src/storage/scanRepository.ts` — Repository module with `getAllScans`, `addScan`, `deleteScan`, `clearAllScans`
- `__tests__/storage/scanRepository.test.ts` — Unit tests for the repository module