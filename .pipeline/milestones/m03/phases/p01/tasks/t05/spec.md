# Task: Write unit tests

## Objective

Write comprehensive unit tests for all repository functions using a mocked AsyncStorage, verifying both the happy paths and error/corruption cases.

## Deliverables

- A new test file `__tests__/storage/scanRepository.test.ts`

## Implementation Details

Tests should mock `@react-native-async-storage/async-storage` to control storage behavior without requiring a real device or runtime. Also mock `expo-crypto`'s `randomUUID` to return predictable values for assertions.

### Required test cases:

1. **`addScan` persists a record** — After calling `addScan(isbn)`, calling `getAllScans()` should return an array containing a record with the given ISBN, a UUID id, and an ISO timestamp string.

2. **`getAllScans` returns `[]` when storage is empty** — When no scans have been added (or the AsyncStorage key does not exist), `getAllScans()` should return an empty array.

3. **`deleteScan` removes only the matching record** — Given multiple records, calling `deleteScan(id)` should remove only the record with the specified id and leave others intact.

4. **`clearAllScans` removes all records** — After adding records and calling `clearAllScans()`, a subsequent `getAllScans()` should return `[]`.

5. **`hasIsbn` returns `true` for existing ISBN** — After persisting a record with a given ISBN, `hasIsbn(isbn)` should return `true`.

6. **`hasIsbn` returns `false` for non-existent ISBN** — `hasIsbn` should return `false` for an ISBN that has not been scanned.

7. **All functions return defaults on AsyncStorage failure** — When AsyncStorage operations throw errors:
   - `getAllScans()` returns `[]`
   - `addScan()` returns `false`
   - `deleteScan()` returns `false`
   - `clearAllScans()` returns `false`
   - `hasIsbn()` returns `false`

8. **Corrupted storage data handled gracefully** — When AsyncStorage contains invalid JSON, `getAllScans()` should return `[]` without throwing.

### Testing infrastructure:
- Use Jest (included with Expo) as the test runner
- Mock `@react-native-async-storage/async-storage` (use the community mock or a manual mock)
- Mock `expo-crypto` to return deterministic UUIDs
- Tests should be runnable via `npx jest` or `npm test`

## Files to Create

- `__tests__/storage/scanRepository.test.ts`

## Dependencies

- Task 3 (Implement repository module) — the functions being tested must exist
- Task 4 (Add error handling) — error handling must be in place for error/corruption test cases to pass

## Verification Criteria

1. `__tests__/storage/scanRepository.test.ts` exists with all required test cases
2. All tests pass when run via `npx jest` or `npm test`
3. Happy path tests verify correct behavior for all five repository functions
4. Error path tests verify that AsyncStorage failures return sensible defaults
5. Corruption test verifies that invalid JSON in storage is handled gracefully
6. AsyncStorage and expo-crypto are properly mocked
7. Tests do not require a device or emulator to run