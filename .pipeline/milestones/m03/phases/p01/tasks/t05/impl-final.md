All 38 tests pass across all 5 test suites.

- `__tests__/storage/scanRepository.test.ts` — **Created**. 8 unit tests for the scan repository:
  - `addScan` persists a record retrievable via `getAllScans`
  - `getAllScans` returns `[]` when storage is empty
  - `deleteScan` removes only the matching record
  - `clearAllScans` removes all records
  - `hasIsbn` returns `true` for existing ISBN
  - `hasIsbn` returns `false` for non-existent ISBN
  - All functions return defaults on AsyncStorage failure (with `console.error` verification)
  - `getAllScans` handles corrupted JSON gracefully