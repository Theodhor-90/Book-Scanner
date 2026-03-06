Good. `expo-crypto` is installed (t01 completed) and provides `randomUUID()`. AsyncStorage (`@react-native-async-storage/async-storage`) is NOT yet installed. Now I have all the context I need. Let me review the task spec once more to be precise about what t02 requires.

The task spec for t02 says: "Define scan record type" — create a TypeScript interface `ScanRecord` in `types/scan.ts`. This is a very focused task: just the type file. No repository, no tests for the type itself beyond TypeScript compilation.

Let me re-read the task spec carefully.

The task spec says:
- Create `types/scan.ts` exporting `ScanRecord` interface
- Three fields: `id` (string), `isbn` (string), `timestamp` (string)
- Verification: file exists, exports interface, has exactly 3 fields, importable, TS compiles without errors

This is a simple single-file task. Let me produce the plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `types/scan.ts` | Create | Defines and exports the `ScanRecord` TypeScript interface with three fields: `id`, `isbn`, and `timestamp` — all typed as `string`. This interface will be consumed by the repository module (task 3), the History screen (phase 2), and scanner-storage integration (phase 3). |

## 2. Dependencies

- **Task t01 (completed)**: `expo-crypto` is already installed. The `ScanRecord.id` field is documented as being generated via `expo-crypto`'s `randomUUID()`, but the type definition itself does not import `expo-crypto` — it only declares the field as `string`.
- **No additional packages required**: This task creates a pure TypeScript interface file with no runtime dependencies.

## 3. Implementation Details

### `types/scan.ts`

**Purpose**: Single-source-of-truth type definition for persisted scan records.

**Exports**:
- `ScanRecord` (interface)

**Interface definition**:
```typescript
export interface ScanRecord {
  id: string;
  isbn: string;
  timestamp: string;
}
```

**Field semantics** (documented for downstream consumers):
- `id` — Unique identifier, generated via `Crypto.randomUUID()` at record creation time
- `isbn` — The scanned ISBN-13 value (normalized from ISBN-10 if applicable)
- `timestamp` — ISO 8601 formatted datetime string (e.g., `"2026-03-06T14:30:00.000Z"`)

**Key decisions**:
- All fields are `string` typed. The `timestamp` is stored as an ISO 8601 string (not a `Date` or `number`) per the phase spec's design decision #4, enabling lexicographic sorting and easy `Date` constructor parsing.
- The interface is exported as a named export for conventional tree-shakeable imports: `import { ScanRecord } from '../types/scan'`.
- No JSDoc comments or runtime code — this is a pure type file. Comments describing field semantics are included only as inline comments matching the phase spec's documentation.

## 4. API Contracts

N/A — This task produces a TypeScript interface only. There is no runtime API surface, no functions, and no I/O. The interface defines a data shape contract:

```typescript
// Example ScanRecord value
{
  id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  isbn: "9780306406157",
  timestamp: "2026-03-06T14:30:00.000Z"
}
```

## 5. Test Plan

No dedicated test file is needed for this task. The verification criteria are satisfied by TypeScript compilation:

1. **TypeScript compilation check** — Running `npx tsc --noEmit` confirms the interface is syntactically valid, exportable, and produces no type errors.
2. **Import verification** — The compilation check implicitly validates that `ScanRecord` is importable from `../types/scan` (or equivalent path) since later tasks will import it; for this task, the `tsc` pass over the file itself is sufficient.

The phase spec's task 5 ("Write unit tests") is scoped to the repository module (task 3), not this type definition task. Adding test cases for a pure interface would be speculative scope creep.

## 6. Implementation Order

1. **Create the `types/` directory** — The directory does not currently exist in the project.
2. **Create `types/scan.ts`** — Write the file containing the exported `ScanRecord` interface with three `string` fields (`id`, `isbn`, `timestamp`).
3. **Run TypeScript compilation** — Execute `npx tsc --noEmit` to verify the file compiles without errors.

## 7. Verification Commands

```bash
# Verify the file exists
ls types/scan.ts

# Verify TypeScript compiles without errors
npx tsc --noEmit

# Verify the interface is exported (quick grep check)
grep -q 'export interface ScanRecord' types/scan.ts && echo "ScanRecord exported" || echo "FAIL: ScanRecord not found"

# Verify all three fields exist
grep -q 'id: string' types/scan.ts && grep -q 'isbn: string' types/scan.ts && grep -q 'timestamp: string' types/scan.ts && echo "All fields present" || echo "FAIL: Missing fields"

# Run existing tests to confirm no regressions
npx jest
```

## 8. Design Deviations

None.