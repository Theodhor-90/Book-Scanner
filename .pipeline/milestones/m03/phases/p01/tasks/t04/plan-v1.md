Now I have all the context I need. Let me produce the detailed implementation plan.

# Task 4: Add Error Handling to scanRepository.ts

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `storage/scanRepository.ts` | Modify | Wrap all five async functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`) in try/catch blocks that log errors via `console.error` and return sensible defaults on failure |
| `__tests__/storage/scanRepository.test.ts` | Create | Unit tests verifying all five repository functions handle AsyncStorage failures and corrupted data gracefully |

## 2. Dependencies

- **No new packages required.** All dependencies (`@react-native-async-storage/async-storage`, `expo-crypto`) are already installed.
- **Prerequisite:** Task t03 (completed) — the repository module at `storage/scanRepository.ts` must exist with all five functions.

## 3. Implementation Details

### `storage/scanRepository.ts` (Modify)

The existing file has five async functions that call AsyncStorage without any try/catch protection. Each function must be wrapped in a try/catch block following the **catch-log-return-default** pattern.

#### `getAllScans()`

Current code calls `AsyncStorage.getItem()` and `JSON.parse()` without error handling. Wrap the entire function body in try/catch:

```typescript
export async function getAllScans(): Promise<ScanRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read scans from AsyncStorage', error);
    return [];
  }
}
```

- The catch block covers both AsyncStorage read failures **and** `JSON.parse` failures (corrupted/invalid JSON)
- Default return: `[]`
- Log message: `"Failed to read scans from AsyncStorage"`

#### `addScan(isbn: string)`

Current code calls `getAllScans()`, then `AsyncStorage.setItem()`. Wrap in try/catch:

```typescript
export async function addScan(isbn: string): Promise<boolean> {
  try {
    const newRecord: ScanRecord = {
      id: randomUUID(),
      isbn,
      timestamp: new Date().toISOString(),
    };
    const existing = await getAllScans();
    const updated = [newRecord, ...existing];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to write scan to AsyncStorage', error);
    return false;
  }
}
```

- Default return: `false`
- Log message: `"Failed to write scan to AsyncStorage"`
- Note: `getAllScans()` has its own try/catch that returns `[]` on failure, so if only the read fails, `addScan` will still attempt to write `[newRecord]`. If the `setItem` call itself fails, the outer catch handles it.

#### `deleteScan(id: string)`

Current code calls `getAllScans()`, filters, then `AsyncStorage.setItem()`. Wrap in try/catch:

```typescript
export async function deleteScan(id: string): Promise<boolean> {
  try {
    const existing = await getAllScans();
    const filtered = existing.filter(record => record.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Failed to delete scan from AsyncStorage', error);
    return false;
  }
}
```

- Default return: `false`
- Log message: `"Failed to delete scan from AsyncStorage"`

#### `clearAllScans()`

Current code calls `AsyncStorage.removeItem()`. Wrap in try/catch:

```typescript
export async function clearAllScans(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Failed to clear scans from AsyncStorage', error);
    return false;
  }
}
```

- Default return: `false`
- Log message: `"Failed to clear scans from AsyncStorage"`

#### `hasIsbn(isbn: string)`

Current code calls `getAllScans()` and checks with `.some()`. Wrap in try/catch:

```typescript
export async function hasIsbn(isbn: string): Promise<boolean> {
  try {
    const scans = await getAllScans();
    return scans.some(record => record.isbn === isbn);
  } catch (error) {
    console.error('Failed to check ISBN in AsyncStorage', error);
    return false;
  }
}
```

- Default return: `false`
- Log message: `"Failed to check ISBN in AsyncStorage"`

### `__tests__/storage/scanRepository.test.ts` (Create)

Unit tests using Jest's manual mocking to mock `@react-native-async-storage/async-storage` and `expo-crypto`.

**Mock setup:**

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAllScans, addScan, deleteScan, clearAllScans, hasIsbn } from '../../storage/scanRepository';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => 'test-uuid-1234'),
}));
```

Each test group targets one function. A `beforeEach` clears all mocks. Tests verify both the happy path (to confirm the function still works correctly with try/catch) and the error path (to verify graceful degradation).

## 4. API Contracts

No changes to the public API. All five functions retain their existing signatures and return types. The only behavioral change is that functions now return default values on failure instead of throwing:

| Function | Signature (unchanged) | Success return | Failure return |
|---|---|---|---|
| `getAllScans` | `() => Promise<ScanRecord[]>` | Array of scan records | `[]` |
| `addScan` | `(isbn: string) => Promise<boolean>` | `true` | `false` |
| `deleteScan` | `(id: string) => Promise<boolean>` | `true` | `false` |
| `clearAllScans` | `() => Promise<boolean>` | `true` | `false` |
| `hasIsbn` | `(isbn: string) => Promise<boolean>` | `true` if found, `false` if not | `false` |

## 5. Test Plan

### Test Setup

- Jest with `ts-jest` preset, `node` test environment (per existing `jest.config.js`)
- Mock `@react-native-async-storage/async-storage` with `jest.mock()` providing `getItem`, `setItem`, `removeItem` as `jest.fn()`
- Mock `expo-crypto` with `jest.mock()` providing `randomUUID` returning a deterministic value
- `beforeEach`: call `jest.clearAllMocks()` and reset `console.error` spy

### Test Specifications

#### `describe('getAllScans')`

1. **returns `[]` when storage is empty (key not found)**
   - Mock: `AsyncStorage.getItem` resolves to `null`
   - Assert: result is `[]`

2. **returns parsed records when storage contains valid JSON**
   - Mock: `AsyncStorage.getItem` resolves to `JSON.stringify([{ id: '1', isbn: '9780306406157', timestamp: '2026-03-06T00:00:00.000Z' }])`
   - Assert: result equals the expected array

3. **returns `[]` and logs error when AsyncStorage.getItem rejects**
   - Mock: `AsyncStorage.getItem` rejects with `new Error('storage error')`
   - Assert: result is `[]`
   - Assert: `console.error` called with `'Failed to read scans from AsyncStorage'` and the error

4. **returns `[]` and logs error when stored data is corrupted (invalid JSON)**
   - Mock: `AsyncStorage.getItem` resolves to `'not valid json{{'`
   - Assert: result is `[]`
   - Assert: `console.error` called with `'Failed to read scans from AsyncStorage'` and a SyntaxError

#### `describe('addScan')`

5. **persists a new record and returns `true` on success**
   - Mock: `AsyncStorage.getItem` resolves to `null`, `AsyncStorage.setItem` resolves
   - Assert: returns `true`
   - Assert: `AsyncStorage.setItem` called with the storage key and JSON containing a record with `id: 'test-uuid-1234'`, the given isbn, and a timestamp string

6. **returns `false` and logs error when AsyncStorage.setItem rejects**
   - Mock: `AsyncStorage.getItem` resolves to `null`, `AsyncStorage.setItem` rejects with `new Error('write error')`
   - Assert: returns `false`
   - Assert: `console.error` called with `'Failed to write scan to AsyncStorage'`

#### `describe('deleteScan')`

7. **removes matching record and returns `true` on success**
   - Mock: `AsyncStorage.getItem` resolves to JSON with two records, `AsyncStorage.setItem` resolves
   - Call with the id of the first record
   - Assert: returns `true`
   - Assert: `AsyncStorage.setItem` called with JSON containing only the second record

8. **returns `false` and logs error when AsyncStorage.setItem rejects**
   - Mock: `AsyncStorage.getItem` resolves to valid JSON, `AsyncStorage.setItem` rejects
   - Assert: returns `false`
   - Assert: `console.error` called with `'Failed to delete scan from AsyncStorage'`

#### `describe('clearAllScans')`

9. **removes storage key and returns `true` on success**
   - Mock: `AsyncStorage.removeItem` resolves
   - Assert: returns `true`
   - Assert: `AsyncStorage.removeItem` called with the storage key

10. **returns `false` and logs error when AsyncStorage.removeItem rejects**
    - Mock: `AsyncStorage.removeItem` rejects with `new Error('remove error')`
    - Assert: returns `false`
    - Assert: `console.error` called with `'Failed to clear scans from AsyncStorage'`

#### `describe('hasIsbn')`

11. **returns `true` when ISBN exists in storage**
    - Mock: `AsyncStorage.getItem` resolves to JSON with a record containing `isbn: '9780306406157'`
    - Assert: `hasIsbn('9780306406157')` returns `true`

12. **returns `false` when ISBN does not exist in storage**
    - Mock: `AsyncStorage.getItem` resolves to JSON with records not matching the query
    - Assert: `hasIsbn('9999999999999')` returns `false`

13. **returns `false` and logs error when AsyncStorage.getItem rejects**
    - Mock: `AsyncStorage.getItem` rejects with `new Error('read error')`
    - Assert: returns `false`
    - Assert: `console.error` called with `'Failed to check ISBN in AsyncStorage'`

## 6. Implementation Order

1. **Modify `storage/scanRepository.ts`** — Add try/catch blocks to all five functions with the exact error messages and default returns specified in Section 3.

2. **Create `__tests__/storage/scanRepository.test.ts`** — Write all 13 test cases as specified in Section 5, with the mock setup and `beforeEach` cleanup.

3. **Run tests** — Execute `npx jest __tests__/storage/scanRepository.test.ts` to verify all tests pass.

4. **Run TypeScript check** — Execute `npx tsc --noEmit` to confirm no type errors were introduced.

## 7. Verification Commands

```bash
# Run the repository unit tests
npx jest __tests__/storage/scanRepository.test.ts --verbose

# Run all project tests to ensure no regressions
npx jest --verbose

# Typecheck the project
npx tsc --noEmit
```

## 8. Design Deviations

None.