# Task: Add error handling

## Objective

Wrap all AsyncStorage operations in the repository module with try/catch blocks, ensuring that storage failures are logged and return sensible defaults rather than throwing uncaught exceptions.

## Deliverables

- Modified `storage/scanRepository.ts` with comprehensive error handling around all AsyncStorage operations

## Implementation Details

The error handling strategy is **catch-log-return-default**:

- All AsyncStorage operations (`getItem`, `setItem`, `removeItem`) must be wrapped in try/catch blocks
- On caught errors, log via `console.error` with a descriptive message specific to the operation, e.g.:
  - `"Failed to read scans from AsyncStorage"`
  - `"Failed to write scan to AsyncStorage"`
  - `"Failed to delete scan from AsyncStorage"`
  - `"Failed to clear scans from AsyncStorage"`
  - `"Failed to check ISBN in AsyncStorage"`
- Return sensible defaults on failure:
  - `getAllScans()` → returns `[]`
  - `addScan()` → returns `false`
  - `deleteScan()` → returns `false`
  - `clearAllScans()` → returns `false`
  - `hasIsbn()` → returns `false`
- **Corrupted storage data** (invalid JSON) must also be handled gracefully: `getAllScans()` should catch JSON parse errors and return `[]`
- This approach prevents uncaught exceptions from crashing the app while keeping the API simple — callers receive plain values, not wrapped result types

## Files to Modify

- `storage/scanRepository.ts`

## Dependencies

- Task 3 (Implement repository module) — the repository functions must exist before error handling can be added to them

## Verification Criteria

1. Every AsyncStorage operation in the repository is wrapped in try/catch
2. Each catch block logs a descriptive error message via `console.error`
3. `getAllScans()` returns `[]` when AsyncStorage read fails
4. `getAllScans()` returns `[]` when stored data is corrupted/invalid JSON
5. `addScan()` returns `false` when AsyncStorage write fails
6. `deleteScan()` returns `false` when AsyncStorage operation fails
7. `clearAllScans()` returns `false` when AsyncStorage remove fails
8. `hasIsbn()` returns `false` when AsyncStorage read fails
9. No uncaught exceptions propagate from any repository function