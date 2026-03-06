Now I have all the context. Let me produce the revised plan addressing every feedback point.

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

2. **`addScan(isbn: string): Promise<boolean>`**
   - Creates a new `ScanRecord`: `{ id: randomUUID(), isbn, timestamp: new Date().toISOString() }`.
   - Calls `getAllScans()` to get the current array.
   - Prepends the new record to the array (most recent first): `[newRecord, ...existing]`.
   - Serializes via `JSON.stringify()` and writes with `AsyncStorage.setItem(STORAGE_KEY, ...)`.
   - Returns `true` on success.

3. **`deleteScan(id: string): Promise<boolean>`**
   - Calls `getAllScans()` to get the current array.
   - Filters out the record where `record.id === id`.
   - Writes the filtered array back with `AsyncStorage.setItem(STORAGE_KEY, ...)`.
   - Returns `true` on success.

4. **`clearAllScans(): Promise<boolean>`**
   - Calls `AsyncStorage.removeItem(STORAGE_KEY)`.
   - Returns `true` on success.

5. **`hasIsbn(isbn: string): Promise<boolean>`**
   - Calls `getAllScans()` to get the current array.
   - Returns `scans.some(record => record.isbn === isbn)`.

**Note on error handling:** This task implements the functional "happy path" for all five functions. Try/catch error handling, `console.error` logging, and default return values on failure are the responsibility of Task 4 and are intentionally omitted here.

## 4. API Contracts

### `getAllScans()`
- **Input:** None
- **Output:** `Promise<ScanRecord[]>`
- **Example return:** `[{ id: "a1b2c3d4-...", isbn: "9780306406157", timestamp: "2026-03-06T14:30:00.000Z" }]`
- **Empty storage:** `[]`

### `addScan(isbn: string)`
- **Input:** `isbn` — a string ISBN-13 value (e.g., `"9780306406157"`)
- **Output:** `Promise<boolean>` — `true` if persisted successfully
- **Side effect:** Prepends a new `ScanRecord` to the stored array with a generated UUID `id` and ISO 8601 `timestamp`

### `deleteScan(id: string)`
- **Input:** `id` — the UUID string of the record to remove (e.g., `"a1b2c3d4-..."`)
- **Output:** `Promise<boolean>` — `true` if write succeeded
- **Side effect:** Removes the matching record from the stored array

### `clearAllScans()`
- **Input:** None
- **Output:** `Promise<boolean>` — `true` if removal succeeded
- **Side effect:** Removes the `@book-scanner/scans` key from AsyncStorage entirely

### `hasIsbn(isbn: string)`
- **Input:** `isbn` — a string ISBN-13 value (e.g., `"9780306406157"`)
- **Output:** `Promise<boolean>` — `true` if any stored record matches, `false` otherwise

## 5. Implementation Order

1. **Install `@react-native-async-storage/async-storage`** — Run `npx expo install @react-native-async-storage/async-storage`. This is a prerequisite for the repository module. (Note: The phase spec lists AsyncStorage as a Milestone 1 default-available dependency, but the current `package.json` does not include it, so it must be installed.)

2. **Create `storage/scanRepository.ts`** — Implement all five exported functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`) with the internal `STORAGE_KEY` constant and imports from `async-storage`, `expo-crypto`, and `types/scan`. No try/catch wrappers — basic functional implementation only.

3. **Verify** — Confirm TypeScript compilation passes and the file exports all five functions.

## 6. Verification Commands

```bash
# Verify AsyncStorage is installed
node -e "require.resolve('@react-native-async-storage/async-storage')"

# Verify the repository file exists and exports all five functions
node -e "
const fs = require('fs');
const src = fs.readFileSync('storage/scanRepository.ts', 'utf8');
const fns = ['getAllScans', 'addScan', 'deleteScan', 'clearAllScans', 'hasIsbn'];
fns.forEach(fn => { if (!src.includes('export async function ' + fn)) throw new Error('Missing: ' + fn); });
console.log('All five functions exported');
"

# Verify TypeScript compilation
npx tsc --noEmit
```

## 7. Design Deviations

**Deviation: Installing `@react-native-async-storage/async-storage`**

- **What the parent spec assumes:** The phase spec's Dependencies section states "Milestone 1 (Foundation) — Expo project with dev client builds and `@react-native-async-storage/async-storage` available", implying it is already installed.
- **Why this is problematic:** The current `package.json` does not include `@react-native-async-storage/async-storage`. The repository module cannot import from it without installation.
- **Alternative chosen:** Install the package as the first step of this task via `npx expo install @react-native-async-storage/async-storage`. This is the minimal action needed to unblock the repository module implementation. The task spec itself lists `AsyncStorage` from `@react-native-async-storage/async-storage` as an import, so installation is an implicit requirement.