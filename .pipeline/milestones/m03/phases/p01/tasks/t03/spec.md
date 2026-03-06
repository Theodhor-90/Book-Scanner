# Task: Implement repository module

## Objective

Create the AsyncStorage-backed repository module that provides CRUD operations for scan records. This module is the core persistence layer that the History screen (Phase 2) and scanner integration (Phase 3) will consume.

## Deliverables

- A new file `storage/scanRepository.ts` exporting five async functions

## Implementation Details

All scan records are stored as a JSON-serialized array under a single AsyncStorage key: `@book-scanner/scans`. This is a deliberate design decision — appropriate for v1 scan volumes, avoids multi-key coordination, and makes clearAll trivial.

The repository is implemented as a set of exported async functions (not a class or context provider), keeping it decoupled from React's component tree and easily testable.

### Functions to implement:

1. **`getAllScans(): Promise<ScanRecord[]>`** — Reads the stored JSON string from AsyncStorage key `@book-scanner/scans`, parses it, and returns all scan records. Returns `[]` if the key does not exist or if parsing fails.

2. **`addScan(isbn: string): Promise<boolean>`** — Generates a new `ScanRecord` with:
   - `id` from `expo-crypto`'s `randomUUID()`
   - `timestamp` from `new Date().toISOString()`
   - The provided `isbn`
   
   Reads the current array, **prepends** the new record (most recent first), writes the updated array back to AsyncStorage. Returns `true` on success, `false` on failure.

3. **`deleteScan(id: string): Promise<boolean>`** — Reads the current array, filters out the record matching the given id, writes the filtered array back. Returns `true` on success, `false` on failure.

4. **`clearAllScans(): Promise<boolean>`** — Removes the AsyncStorage key entirely (using `AsyncStorage.removeItem`). Returns `true` on success, `false` on failure.

5. **`hasIsbn(isbn: string): Promise<boolean>`** — Reads the current array and returns `true` if any record has a matching ISBN, `false` otherwise (including on storage errors). This supports Phase 3's full-history duplicate checking.

### Key constraints:
- Use the AsyncStorage key `@book-scanner/scans`
- Import `ScanRecord` from `types/scan.ts` (Task 2)
- Import `randomUUID` from `expo-crypto`
- Import `AsyncStorage` from `@react-native-async-storage/async-storage`
- Note: Error handling (try/catch) is the focus of Task 4, but basic implementation should be functional

## Files to Create

- `storage/scanRepository.ts`

## Dependencies

- Task 1 (Install expo-crypto) — needed for `randomUUID()`
- Task 2 (Define scan record type) — needed for `ScanRecord` interface import

## Verification Criteria

1. `storage/scanRepository.ts` exists and exports all five functions
2. `addScan` creates a record with a UUID id, ISO timestamp, and the provided ISBN
3. `addScan` prepends new records (most recent first in the array)
4. `getAllScans` reads and parses the stored JSON array
5. `deleteScan` removes only the matching record by id
6. `clearAllScans` removes the storage key entirely
7. `hasIsbn` returns correct boolean for ISBN existence
8. All functions use the `@book-scanner/scans` AsyncStorage key
9. TypeScript compilation passes without errors