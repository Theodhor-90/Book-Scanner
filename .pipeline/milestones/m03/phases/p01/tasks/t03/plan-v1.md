I now have all the context needed. Let me produce the implementation plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `storage/scanRepository.ts` | Create | Repository module exporting five async functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`) that provide CRUD operations over scan records persisted as a JSON array in AsyncStorage under the key `@book-scanner/scans`. |

## 2. Dependencies

- **`@react-native-async-storage/async-storage`** — Must be installed before implementation. Not currently in `package.json`. Install via `npx expo install @react-native-async-storage/async-storage`.
- **`expo-crypto`** — Already installed (Task t01). Provides `randomUUID()` for id generation.
- **`types/scan.ts`** — Already created (Task t02). Provides the `ScanRecord` interface (`id: string`, `isbn: string`, `timestamp: string`).

## 3. Implementation Details

### `storage/scanRepository.ts`

**Purpose:** Core persistence layer for scan records. All functions are plain exported async functions (not a class), keeping the module decoupled from React's component tree and easily testable.

**Storage strategy:** All records are stored as a JSON-serialized array under a single AsyncStorage key `@book-scanner/scans`. Every write re-serializes the full array, which is acceptable at v1 scale.

**Imports:**
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { ScanRecord } from '../types/scan';
```

**Internal constant:**
```typescript
const STORAGE_KEY = '@book-scanner/scans';
```

**Exported functions:**

1. **`getAllScans(): Promise<ScanRecord[]>`**
   - Calls `AsyncStorage.getItem(STORAGE_KEY)`.
   - If the result is `null`, returns `[]`.
   - Parses the JSON string via `JSON.parse()` and returns the resulting array.
   - On any error (AsyncStorage failure or JSON parse failure), logs via `console.error` with message `"Failed to read scans from AsyncStorage"` and returns `[]`.

2. **`addScan(isbn: string): Promise<boolean>`**
   - Creates a new `ScanRecord`: `{ id: randomUUID(), isbn, timestamp: new Date().toISOString() }`.
   - Calls `getAllScans()` to get the current array.
   - Prepends the new record to the array (most recent first): `[newRecord, ...existing]`.
   - Serializes via `JSON.stringify()` and writes with `AsyncStorage.setItem(STORAGE_KEY, ...)`.
   - Returns `true` on success.
   - On any error, logs via `console.error` with message `"Failed to add scan to AsyncStorage"` and returns `false`.

3. **`deleteScan(id: string): Promise<boolean>`**
   - Calls `getAllScans()` to get the current array.
   - Filters out the record where `record.id === id`.
   - Writes the filtered array back with `AsyncStorage.setItem(STORAGE_KEY, ...)`.
   - Returns `true` on success.
   - On any error, logs via `console.error` with message `"Failed to delete scan from AsyncStorage"` and returns `false`.

4. **`clearAllScans(): Promise<boolean>`**
   - Calls `AsyncStorage.removeItem(STORAGE_KEY)`.
   - Returns `true` on success.
   - On any error, logs via `console.error` with message `"Failed to clear scans from AsyncStorage"` and returns `false`.

5. **`hasIsbn(isbn: string): Promise<boolean>`**
   - Calls `getAllScans()` to get the current array.
   - Returns `scans.some(record => record.isbn === isbn)`.
   - Because `getAllScans()` already handles errors by returning `[]`, `hasIsbn` will return `false` on storage errors, which is the correct default.

**Error handling pattern:** Each function that directly calls AsyncStorage wraps the call in a try/catch. On caught errors, log with `console.error(message, error)` and return the default value (`[]` for `getAllScans`, `false` for the others). `hasIsbn` delegates to `getAllScans` so it inherits error handling without needing its own try/catch.

## 4. API Contracts

### `getAllScans()`
- **Input:** None
- **Output:** `Promise<ScanRecord[]>`
- **Example return:** `[{ id: "a1b2c3d4-...", isbn: "9780306406157", timestamp: "2026-03-06T14:30:00.000Z" }]`
- **On error / empty:** `[]`

### `addScan(isbn: string)`
- **Input:** `isbn` — a string ISBN-13 value (e.g., `"9780306406157"`)
- **Output:** `Promise<boolean>` — `true` if persisted successfully, `false` on failure
- **Side effect:** Prepends a new `ScanRecord` to the stored array with a generated UUID `id` and ISO 8601 `timestamp`

### `deleteScan(id: string)`
- **Input:** `id` — the UUID string of the record to remove (e.g., `"a1b2c3d4-..."`)
- **Output:** `Promise<boolean>` — `true` if write succeeded, `false` on failure
- **Side effect:** Removes the matching record from the stored array

### `clearAllScans()`
- **Input:** None
- **Output:** `Promise<boolean>` — `true` if removal succeeded, `false` on failure
- **Side effect:** Removes the `@book-scanner/scans` key from AsyncStorage entirely

### `hasIsbn(isbn: string)`
- **Input:** `isbn` — a string ISBN-13 value (e.g., `"9780306406157"`)
- **Output:** `Promise<boolean>` — `true` if any stored record matches, `false` otherwise (including on storage errors)

## 5. Test Plan

**Test file:** `__tests__/storage/scanRepository.test.ts`

**Test environment:** `node` (default from `jest.config.js`). No jsdom needed — this is pure logic with mocked AsyncStorage.

**Setup:**
- Mock `@react-native-async-storage/async-storage` with an in-memory store object. Provide `getItem`, `setItem`, and `removeItem` as `jest.fn()` implementations backed by a plain `Record<string, string>`.
- Mock `expo-crypto` to return deterministic UUIDs via `jest.fn()` so assertions can check exact id values.
- Spy on `console.error` to verify error logging and suppress test output noise.

**Test specifications:**

1. **`getAllScans` returns `[]` when storage is empty** — Mock `getItem` to return `null`. Assert result is `[]`.

2. **`getAllScans` returns parsed records** — Mock `getItem` to return a JSON string of two `ScanRecord` objects. Assert result is the parsed array with correct values.

3. **`getAllScans` returns `[]` on corrupted JSON** — Mock `getItem` to return `"not valid json"`. Assert result is `[]`. Assert `console.error` was called.

4. **`getAllScans` returns `[]` when AsyncStorage throws** — Mock `getItem` to reject. Assert result is `[]`. Assert `console.error` was called.

5. **`addScan` persists a record retrievable via `getAllScans`** — Call `addScan("9780306406157")`. Then call `getAllScans()`. Assert the returned array contains one record with the mocked UUID, the provided ISBN, and an ISO timestamp string.

6. **`addScan` prepends new records** — Call `addScan` twice with different ISBNs. Assert `getAllScans()` returns the second-added record first.

7. **`addScan` returns `false` when AsyncStorage throws** — Mock `setItem` to reject. Call `addScan`. Assert return is `false`. Assert `console.error` was called.

8. **`deleteScan` removes only the matching record** — Pre-populate storage with two records. Call `deleteScan` with one id. Assert `getAllScans()` returns only the other record.

9. **`deleteScan` returns `false` when AsyncStorage throws** — Mock `setItem` to reject. Call `deleteScan`. Assert return is `false`. Assert `console.error` was called.

10. **`clearAllScans` removes all records** — Pre-populate storage. Call `clearAllScans()`. Assert `getAllScans()` returns `[]`. Assert `removeItem` was called with `@book-scanner/scans`.

11. **`clearAllScans` returns `false` when AsyncStorage throws** — Mock `removeItem` to reject. Assert return is `false`. Assert `console.error` was called.

12. **`hasIsbn` returns `true` for existing ISBN** — Pre-populate storage with a record. Call `hasIsbn` with that ISBN. Assert `true`.

13. **`hasIsbn` returns `false` for non-existing ISBN** — Pre-populate storage. Call `hasIsbn` with a different ISBN. Assert `false`.

14. **`hasIsbn` returns `false` when storage is empty** — Call `hasIsbn` on empty storage. Assert `false`.

## 6. Implementation Order

1. **Install `@react-native-async-storage/async-storage`** — Run `npx expo install @react-native-async-storage/async-storage`. This is a prerequisite for the repository module. (Note: The phase spec lists AsyncStorage as a Milestone 1 default-available dependency, but the current `package.json` does not include it, so it must be installed.)

2. **Create `storage/scanRepository.ts`** — Implement all five exported functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`) with the internal `STORAGE_KEY` constant, imports from `async-storage`, `expo-crypto`, and `types/scan`, and full try/catch error handling as specified.

3. **Create `__tests__/storage/scanRepository.test.ts`** — Write all 14 test cases with mocked AsyncStorage and expo-crypto, following the existing test conventions (ts-jest, `__tests__/` directory structure, `jest.fn()` mocking pattern).

4. **Run tests and verify** — Execute `npm test` to ensure all tests pass and TypeScript compilation succeeds.

## 7. Verification Commands

```bash
# Verify AsyncStorage is installed
node -e "require.resolve('@react-native-async-storage/async-storage')"

# Verify the repository file exists and exports all five functions
node -e "
const ts = require('typescript');
const fs = require('fs');
const src = fs.readFileSync('storage/scanRepository.ts', 'utf8');
const fns = ['getAllScans', 'addScan', 'deleteScan', 'clearAllScans', 'hasIsbn'];
fns.forEach(fn => { if (!src.includes('export async function ' + fn)) throw new Error('Missing: ' + fn); });
console.log('All five functions exported');
"

# Verify TypeScript compilation
npx tsc --noEmit

# Run all tests
npm test

# Run only the repository tests
npx jest __tests__/storage/scanRepository.test.ts
```

## 8. Design Deviations

**Deviation: Installing `@react-native-async-storage/async-storage`**

- **What the parent spec assumes:** The phase spec's Dependencies section states "Milestone 1 (Foundation) — Expo project with dev client builds and `@react-native-async-storage/async-storage` available", implying it is already installed.
- **Why this is problematic:** The current `package.json` does not include `@react-native-async-storage/async-storage`. The repository module cannot import from it without installation.
- **Alternative chosen:** Install the package as the first step of this task via `npx expo install @react-native-async-storage/async-storage`. This is the minimal action needed to unblock the repository module implementation. The task spec itself does not restrict installation — it lists `AsyncStorage` from `@react-native-async-storage/async-storage` as an import — so this is an implicit requirement.