Now I have everything I need. The feedback is clear: the plan-v1 included creating a test file (`__tests__/storage/scanRepository.test.ts`) which belongs to Task t05, not t04. I need to remove all test-related content and scope the plan strictly to modifying `storage/scanRepository.ts`.

# Task 4: Add Error Handling to scanRepository.ts

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `storage/scanRepository.ts` | Modify | Wrap all five async functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`) in try/catch blocks that log errors via `console.error` and return sensible defaults on failure |

## 2. Dependencies

- **No new packages required.** All dependencies (`@react-native-async-storage/async-storage`, `expo-crypto`) are already installed.
- **Prerequisite:** Task t03 (completed) — the repository module at `storage/scanRepository.ts` must exist with all five functions.

## 3. Implementation Details

### `storage/scanRepository.ts` (Modify)

The existing file has five async functions that call AsyncStorage without any try/catch protection. Each function must be wrapped in a try/catch block following the **catch-log-return-default** pattern.

#### `getAllScans()`

Current code (lines 7–11) calls `AsyncStorage.getItem()` and `JSON.parse()` without error handling. Wrap the entire function body in try/catch:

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

Current code (lines 13–22) calls `getAllScans()`, then `AsyncStorage.setItem()`. Wrap in try/catch:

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

Current code (lines 25–29) calls `getAllScans()`, filters, then `AsyncStorage.setItem()`. Wrap in try/catch:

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

Current code (lines 32–34) calls `AsyncStorage.removeItem()`. Wrap in try/catch:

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

Current code (lines 37–40) calls `getAllScans()` and checks with `.some()`. Wrap in try/catch:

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

## 4. API Contracts

No changes to the public API. All five functions retain their existing signatures and return types. The only behavioral change is that functions now return default values on failure instead of throwing:

| Function | Signature (unchanged) | Success return | Failure return |
|---|---|---|---|
| `getAllScans` | `() => Promise<ScanRecord[]>` | Array of scan records | `[]` |
| `addScan` | `(isbn: string) => Promise<boolean>` | `true` | `false` |
| `deleteScan` | `(id: string) => Promise<boolean>` | `true` | `false` |
| `clearAllScans` | `() => Promise<boolean>` | `true` | `false` |
| `hasIsbn` | `(isbn: string) => Promise<boolean>` | `true` if found, `false` if not | `false` |

## 5. Implementation Order

1. **Modify `storage/scanRepository.ts`** — Add try/catch blocks to all five functions with the exact error messages and default returns specified in Section 3.

2. **Run TypeScript check** — Execute `npx tsc --noEmit` to confirm no type errors were introduced.

## 6. Verification Commands

```bash
# Typecheck the project
npx tsc --noEmit
```

## 7. Design Deviations

None.