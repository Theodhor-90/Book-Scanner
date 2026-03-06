Now I have everything I need. Here is the complete implementation plan:

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `__tests__/storage/scanRepository.test.ts` | Create | Unit tests for all five repository functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`), covering happy paths, AsyncStorage failure paths, and corrupted data handling |

## 2. Dependencies

- **Already installed (no new packages required):**
  - `jest` (v29.7.0) — test runner, in devDependencies
  - `ts-jest` (v29.3.4) — TypeScript transform for Jest, in devDependencies
  - `@types/jest` (v29.5.14) — Jest type definitions, in devDependencies
  - `@react-native-async-storage/async-storage` (v2.2.0) — provides the community Jest mock at `@react-native-async-storage/async-storage/jest/async-storage-mock`
- **Sibling task outputs (must exist):**
  - `storage/scanRepository.ts` — the module under test (tasks t03 + t04)
  - `types/scan.ts` — the `ScanRecord` interface (task t02)

## 3. Implementation Details

### `__tests__/storage/scanRepository.test.ts`

**Purpose:** Verify the correctness of all five async repository functions under normal operation, storage failures, and data corruption.

**Mocking strategy:**

1. **`@react-native-async-storage/async-storage`** — Use `jest.mock()` with a manual mock implementation. The community mock (`@react-native-async-storage/async-storage/jest/async-storage-mock`) provides a working in-memory store with `jest.fn()` wrappers on all methods, but for error-path tests the individual methods (`getItem`, `setItem`, `removeItem`) need to be overridden with `mockRejectedValueOnce`. Use the manual mock approach: `jest.mock('@react-native-async-storage/async-storage')` and import it, then control behavior per test by manipulating the mock's `__INTERNAL_MOCK_STORAGE__` or by overriding return values.

   However, the simpler and more reliable approach — consistent with how the other test files in this project mock modules — is a fully manual `jest.mock()` at the top of the file with `jest.fn()` stubs for `getItem`, `setItem`, and `removeItem`. This gives full control in each test without depending on the community mock's internal implementation details.

2. **`expo-crypto`** — Mock `randomUUID` to return a deterministic value (e.g., `'test-uuid-1'`) so that `addScan` results can be precisely asserted. Use `jest.mock('expo-crypto', () => ({ randomUUID: jest.fn(() => 'test-uuid-1') }))`.

3. **`Date`** — Spy on `Date.prototype.toISOString` (or mock `Date`) to return a deterministic timestamp string for assertions on the `timestamp` field of created records.

**Test structure (8 test cases in `describe('scanRepository')`):**

1. **`addScan persists a record retrievable via getAllScans`** — Mock `getItem` to return `null` (empty store), then call `addScan('9780306406157')`. Verify `setItem` was called with the storage key and a JSON string containing an array with one record matching `{ id: 'test-uuid-1', isbn: '9780306406157', timestamp: <mocked ISO string> }`. Then mock `getItem` to return that JSON string and call `getAllScans()` — verify it returns the array with that record.

2. **`getAllScans returns [] when storage is empty`** — Mock `getItem` to return `null`. Call `getAllScans()`. Assert result is `[]`.

3. **`deleteScan removes only the matching record`** — Mock `getItem` to return a JSON array with two records (different ids). Call `deleteScan(id1)`. Assert `setItem` was called with a JSON array containing only the second record.

4. **`clearAllScans removes all records`** — Call `clearAllScans()`. Assert `removeItem` was called with the storage key. Then mock `getItem` to return `null` and call `getAllScans()` — assert it returns `[]`.

5. **`hasIsbn returns true for existing ISBN`** — Mock `getItem` to return a JSON array with a record containing isbn `'9780306406157'`. Call `hasIsbn('9780306406157')`. Assert result is `true`.

6. **`hasIsbn returns false for non-existent ISBN`** — Mock `getItem` to return a JSON array with a record containing isbn `'9780306406157'`. Call `hasIsbn('9999999999999')`. Assert result is `false`.

7. **`all functions return defaults on AsyncStorage failure`** — For each function, mock the underlying AsyncStorage method to reject with an `Error`. Assert:
   - `getAllScans()` → `[]`
   - `addScan('isbn')` → `false`
   - `deleteScan('id')` → `false`
   - `clearAllScans()` → `false`
   - `hasIsbn('isbn')` → `false`
   Also spy on `console.error` and verify it was called for each failure.

8. **`getAllScans handles corrupted JSON gracefully`** — Mock `getItem` to return an invalid JSON string (e.g., `'not valid json{'`). Call `getAllScans()`. Assert result is `[]`. Verify `console.error` was called.

**Key conventions (matching existing test files):**
- `jest.mock()` calls at the top of the file, before imports
- `jest.clearAllMocks()` in `beforeEach` to reset mocks between tests
- Direct import of the module under test after mocks
- No `@jest-environment` override needed — `node` environment (per `jest.config.js`) is sufficient for testing pure async functions

## 4. API Contracts

N/A — This task creates a test file only; it does not define any API surfaces.

## 5. Test Plan

### Test setup

- **Mock `@react-native-async-storage/async-storage`** with `jest.mock()` providing `getItem`, `setItem`, and `removeItem` as `jest.fn()` stubs.
- **Mock `expo-crypto`** with `jest.mock()` returning `{ randomUUID: jest.fn(() => 'test-uuid-1') }`.
- **Spy on `console.error`** using `jest.spyOn(console, 'error').mockImplementation(() => {})` in `beforeEach` to suppress error output and enable assertions. Restore in `afterEach`.
- **Mock `Date.prototype.toISOString`** using `jest.spyOn()` to return a fixed string like `'2026-03-06T12:00:00.000Z'` for deterministic timestamp assertions.
- **`beforeEach`** — Call `jest.clearAllMocks()` and reset `getItem` default implementation to return `null` (empty storage).

### Per-test specification

| # | Test name | Setup | Action | Assertion |
|---|-----------|-------|--------|-----------|
| 1 | `addScan persists a record retrievable via getAllScans` | `getItem` returns `null` | `addScan('9780306406157')` | Returns `true`; `setItem` called with key `@book-scanner/scans` and JSON of `[{ id: 'test-uuid-1', isbn: '9780306406157', timestamp: '2026-03-06T12:00:00.000Z' }]` |
| 2 | `getAllScans returns [] when storage is empty` | `getItem` returns `null` | `getAllScans()` | Returns `[]` |
| 3 | `deleteScan removes only the matching record` | `getItem` returns JSON of two records with ids `'id-a'` and `'id-b'` | `deleteScan('id-a')` | Returns `true`; `setItem` called with JSON containing only the record with id `'id-b'` |
| 4 | `clearAllScans removes all records` | None required | `clearAllScans()` | Returns `true`; `removeItem` called with `@book-scanner/scans` |
| 5 | `hasIsbn returns true for existing ISBN` | `getItem` returns JSON with one record (isbn `'9780306406157'`) | `hasIsbn('9780306406157')` | Returns `true` |
| 6 | `hasIsbn returns false for non-existent ISBN` | `getItem` returns JSON with one record (isbn `'9780306406157'`) | `hasIsbn('9999999999999')` | Returns `false` |
| 7 | `all functions return defaults on AsyncStorage failure` | Mock `getItem`/`setItem`/`removeItem` to reject | Call each of the 5 functions | `getAllScans` → `[]`, `addScan` → `false`, `deleteScan` → `false`, `clearAllScans` → `false`, `hasIsbn` → `false`; `console.error` called for each |
| 8 | `getAllScans handles corrupted JSON gracefully` | `getItem` returns `'not valid json{'` | `getAllScans()` | Returns `[]`; `console.error` called |

## 6. Implementation Order

1. **Create `__tests__/storage/` directory** — Ensure the parent directory exists for the test file.
2. **Write `__tests__/storage/scanRepository.test.ts`** — Single file containing:
   - `jest.mock()` declarations for AsyncStorage and expo-crypto at the top
   - Imports of the mock and the module under test
   - `beforeEach` / `afterEach` setup and teardown
   - All 8 test cases within a `describe('scanRepository')` block

## 7. Verification Commands

```bash
# Run only the scanRepository tests
npx jest __tests__/storage/scanRepository.test.ts

# Run all tests to ensure nothing is broken
npx jest

# Run with verbose output to see each test name
npx jest __tests__/storage/scanRepository.test.ts --verbose
```

## 8. Design Deviations

**Deviation: Manual jest.mock instead of community AsyncStorage mock**

- **Parent spec states:** "Mock `@react-native-async-storage/async-storage` (use the community mock or a manual mock)"
- **Chosen approach:** Manual `jest.mock()` with `jest.fn()` stubs for `getItem`, `setItem`, and `removeItem`.
- **Rationale:** The community mock (`@react-native-async-storage/async-storage/jest/async-storage-mock`) provides a real in-memory store, which makes it harder to control error paths — overriding `getItem` with `mockRejectedValueOnce` while it's also wired to internal storage creates fragile test interactions. A manual mock gives direct, isolated control over each method's behavior per test, which is essential for tests 7 (failure defaults) and 8 (corrupted JSON). This is also consistent with the mocking pattern used in the existing `__tests__/scanFeedback.test.ts` file, where modules are fully manually mocked. The parent spec explicitly permits either approach ("use the community mock or a manual mock").