Now I have all the context I need. Let me produce the revised specification.

# Phase 1: Storage Layer

## Goal

Build an AsyncStorage-backed storage layer that persists scan records (ISBN, timestamp, unique id) using a repository pattern with graceful error handling. This phase establishes the data foundation that the History screen (Phase 2) and scanner-storage integration (Phase 3) will consume.

## Design Decisions

1. **Single AsyncStorage key with JSON-serialized array** — All scan records are stored as a JSON array under one AsyncStorage key (`@book-scanner/scans`). This is appropriate for v1 scan volumes, avoids multi-key coordination complexity, and makes `clearAll` trivial. The trade-off is that every write re-serializes the full array, which is acceptable at expected v1 scale.

2. **Repository pattern as a plain module** — The repository is implemented as a set of exported async functions rather than a class or context provider. This keeps the storage layer decoupled from React's component tree and easily testable. React integration (context/hooks) is deferred to Phase 3 when the scanner needs to call into the repository.

3. **UUID generation via `expo-crypto`** — Each scan record gets a unique id generated via `expo-crypto`'s `randomUUID()` function. This dependency must be installed as part of this phase (`npx expo install expo-crypto`). `expo-crypto` is an Expo-maintained package that provides cryptographically secure UUIDs and works across iOS and Android without additional native configuration.

4. **ISO 8601 timestamp strings** — Timestamps are stored as ISO 8601 strings (e.g., `"2026-03-06T14:30:00.000Z"`). This is human-readable in storage, sorts lexicographically for chronological ordering, and is trivially parseable by the `Date` constructor for display formatting.

5. **Errors handled via catch-log-return-default** — Repository functions wrap AsyncStorage operations in try/catch. On failure, they log the error with `console.error` and return a sensible default: `getAllScans()` returns an empty array, `addScan()` / `deleteScan()` / `clearAllScans()` / `hasIsbn()` return `false` to indicate the operation did not succeed. This prevents uncaught exceptions from crashing the app while keeping the API simple — callers receive plain values, not wrapped result types.

## Tasks

1. **Install `expo-crypto`** — Run `npx expo install expo-crypto` to add the dependency. This provides `randomUUID()` for generating scan record ids.

2. **Define scan record type** — Create a TypeScript interface `ScanRecord` with the following fields:
   - `id`: `string` — unique identifier generated via `expo-crypto`'s `randomUUID()`
   - `isbn`: `string` — the scanned ISBN-13 value
   - `timestamp`: `string` — ISO 8601 formatted datetime string

   Export the interface from a dedicated types file so it can be imported by the History screen and scanner integration in later phases.

3. **Implement repository module** — Create the repository module exporting five async functions:
   - `getAllScans(): Promise<ScanRecord[]>` — Reads the stored JSON string from AsyncStorage, parses it, and returns all scan records. Returns `[]` if the key does not exist or if parsing fails.
   - `addScan(isbn: string): Promise<boolean>` — Generates a new `ScanRecord` (with `randomUUID()` for id and `new Date().toISOString()` for timestamp), reads the current array, prepends the new record, writes the updated array back to AsyncStorage, and returns `true` on success or `false` on failure.
   - `deleteScan(id: string): Promise<boolean>` — Reads the current array, filters out the record matching the given id, writes the filtered array back, and returns `true` on success or `false` on failure.
   - `clearAllScans(): Promise<boolean>` — Removes the AsyncStorage key entirely and returns `true` on success or `false` on failure.
   - `hasIsbn(isbn: string): Promise<boolean>` — Reads the current array and returns `true` if any record has a matching ISBN, `false` otherwise (including on storage errors). This provides an efficient lookup for Phase 3's full-history duplicate checking without requiring callers to load the entire array themselves.

4. **Add error handling** — Wrap all AsyncStorage operations in try/catch blocks. On caught errors, log via `console.error` with a descriptive message (e.g., `"Failed to read scans from AsyncStorage"`) and return the appropriate default value as specified per function above.

5. **Write unit tests** — Test each repository function using a mocked AsyncStorage:
   - `addScan` persists a record that is retrievable via `getAllScans`
   - `getAllScans` returns `[]` when storage is empty or the key is missing
   - `deleteScan` removes only the record matching the given id
   - `clearAllScans` removes all records (subsequent `getAllScans` returns `[]`)
   - `hasIsbn` returns `true` for an ISBN that exists in storage, `false` for one that does not
   - All functions return their default values (not throw) when AsyncStorage operations fail
   - Corrupted storage data (invalid JSON) is handled gracefully by `getAllScans` returning `[]`

## Exit Criteria

1. `expo-crypto` is installed and available in the project
2. A TypeScript interface `ScanRecord` (id, isbn, timestamp) is defined and exported
3. `getAllScans()` returns all persisted scan records from AsyncStorage
4. `addScan(isbn)` creates and persists a new record with a generated UUID and ISO timestamp
5. `deleteScan(id)` removes a single record by id from AsyncStorage
6. `clearAllScans()` removes all scan records from AsyncStorage
7. `hasIsbn(isbn)` checks whether a given ISBN exists in persisted history
8. Storage errors are caught, logged, and handled by returning sensible defaults — no crashes
9. Unit tests pass for all repository operations including error and corruption cases

## Dependencies

- **Milestone 1 (Foundation)** — Expo project with dev client builds and `@react-native-async-storage/async-storage` available
- **Milestone 2 (Scanning & Feedback)** — Defines the scan data (ISBN values) that this layer will persist
- **`expo-crypto`** — Installed as part of Task 1 in this phase
- No dependency on other M03 phases — this is the first phase in the milestone

## Artifacts

- `types/scan.ts` — TypeScript interface for scan records
- `storage/scanRepository.ts` — Repository module with `getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`
- `__tests__/storage/scanRepository.test.ts` — Unit tests for the repository module