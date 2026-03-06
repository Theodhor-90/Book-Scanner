# Task: Define scan record type

## Objective

Create a TypeScript interface `ScanRecord` defining the data shape for persisted scan records. This type will be used by the repository module (Task 3), the History screen (Phase 2), and the scanner-storage integration (Phase 3).

## Deliverables

- A new file `types/scan.ts` exporting the `ScanRecord` interface

## Implementation Details

The `ScanRecord` interface must have the following fields:
- `id`: `string` — unique identifier generated via `expo-crypto`'s `randomUUID()`
- `isbn`: `string` — the scanned ISBN-13 value
- `timestamp`: `string` — ISO 8601 formatted datetime string (e.g., `"2026-03-06T14:30:00.000Z"`)

Design decisions from the phase spec:
- Timestamps are stored as ISO 8601 strings for human readability, lexicographic sorting, and easy parsing via the `Date` constructor
- The interface should be exported so it can be imported by other modules across phases

## Files to Create

- `types/scan.ts`

## Dependencies

- Task 1 (Install expo-crypto) — `expo-crypto` must be installed since the `id` field documentation references `randomUUID()` from that package, though the type definition itself does not import it

## Verification Criteria

1. `types/scan.ts` exists and exports the `ScanRecord` interface
2. The interface has exactly three fields: `id` (string), `isbn` (string), `timestamp` (string)
3. The interface is importable from other modules (e.g., `import { ScanRecord } from '../types/scan'`)
4. TypeScript compilation passes without errors