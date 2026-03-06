No testing library is installed. The existing test setup uses `ts-jest` with `testEnvironment: 'node'`. The hook uses React hooks (`useRef`, `useCallback`), so I need to plan how to test it in a node environment. I'll need `@testing-library/react-hooks` with `react-test-renderer` or I can structure tests to work with the node environment by mocking React. Let me check what approach works best given the constraints.

Given the `testEnvironment: 'node'` setup and no React testing libraries installed, the most pragmatic approach for unit testing the hook is to install `@testing-library/react` and `react-test-renderer` (the modern `renderHook` is in `@testing-library/react` since v13+). However, the task spec says to add unit tests — let me check if the phase spec mentions any specific testing approach or dependencies.

Looking at the task spec again — it lists no specific test dependencies. The existing setup uses `jest` + `ts-jest` with `node` environment. For testing a React hook, `@testing-library/react` with `renderHook` is the standard approach. But that requires a `jsdom` environment. Alternatively, I can use `@testing-library/react-hooks` (standalone) which works with `react-test-renderer`.

Actually, the simplest and most minimal approach: since the hook is a thin wrapper around pure functions and a `Map`, I can test the hook's logic by using `@testing-library/react` with `renderHook`. This requires adding `@testing-library/react` and changing the test environment for that specific test file (via a docblock comment `@jest-environment jsdom`) or using `react-test-renderer`. Let me plan the least intrusive approach.

The cleanest approach: add `@testing-library/react` (which includes `renderHook` since v13) and use `@jest-environment jsdom` docblock at the top of the hook test file. This avoids changing the global jest config.

## 1. Deliverables

- **`hooks/useIsbnScanner.ts`** — New file. Custom React hook that accepts an `onIsbnScanned` callback, returns a `processBarcode` function. Internally validates barcodes via `utils/isbn.ts`, normalizes ISBN-10 to ISBN-13, enforces 3-second cooldown deduplication using an in-memory Map, and fires the callback only for validated, non-duplicate ISBN-13 values.

- **`__tests__/useIsbnScanner.test.ts`** — New file. Unit tests for the `useIsbnScanner` hook covering: valid ISBN-13 pass-through, ISBN-10 normalization and pass-through, invalid barcode rejection, duplicate blocking within cooldown, and duplicate allowance after cooldown expiry.

- **`package.json`** — Modified. Add `@testing-library/react` as a dev dependency (provides `renderHook` for hook testing).

## 2. Dependencies

- **`utils/isbn.ts`** (from task t01, already complete) — Provides `isValidIsbn13`, `isValidIsbn10`, `normalizeToIsbn13`, and `SCAN_COOLDOWN_MS`.
- **New dev dependency:** `@testing-library/react` — Required for `renderHook` to unit test the React hook. The `renderHook` API is included in `@testing-library/react` v13+.
- **React** (already installed at `19.2.0`) — Required by `@testing-library/react`.

## 3. Implementation Details

### `hooks/useIsbnScanner.ts`

**Purpose:** Encapsulate ISBN validation, normalization, and in-session deduplication in a React hook that sits between the raw barcode detection callback and downstream consumers.

**Exports:**
- `useIsbnScanner(onIsbnScanned: (isbn13: string) => void): { processBarcode: (rawValue: string) => void }`

**Interfaces/contracts:**
```typescript
function useIsbnScanner(onIsbnScanned: (isbn13: string) => void): {
  processBarcode: (rawValue: string) => void;
};
```

**Key logic:**
1. `useRef<Map<string, number>>` — Stores a `Map<string, number>` where key is ISBN-13 string and value is `Date.now()` timestamp of last successful scan. Using `useRef` avoids re-renders and persists across renders.
2. `processBarcode(rawValue: string): void` — Wrapped in `useCallback` with `[onIsbnScanned]` dependency:
   - Check `isValidIsbn13(rawValue)` → if true, `isbn13 = rawValue`
   - Else check `isValidIsbn10(rawValue)` → if true, `isbn13 = normalizeToIsbn13(rawValue)`
   - Else return silently (non-ISBN barcode)
   - Retrieve `lastScanned = map.get(isbn13)`
   - If `lastScanned` exists and `Date.now() - lastScanned < SCAN_COOLDOWN_MS`, return silently (within cooldown)
   - Otherwise, `map.set(isbn13, Date.now())` and call `onIsbnScanned(isbn13)`

### `__tests__/useIsbnScanner.test.ts`

**Purpose:** Verify the hook correctly validates, normalizes, deduplicates, and forwards ISBN values.

**Test environment:** Uses `@jest-environment jsdom` docblock comment at the top of the file to enable DOM environment required by `renderHook` from `@testing-library/react`, without changing the global jest config (other tests remain in `node` environment).

**Test structure:** Uses `renderHook` from `@testing-library/react` to render the hook with a mock `onIsbnScanned` callback (`jest.fn()`). Each test calls `result.current.processBarcode(...)` and asserts on the mock callback.

## 4. API Contracts

### `useIsbnScanner` hook

**Input:**
```typescript
onIsbnScanned: (isbn13: string) => void
// Callback that receives validated, deduplicated ISBN-13 strings
```

**Output (return value):**
```typescript
{
  processBarcode: (rawValue: string) => void
  // Pass raw barcode strings to this function; suitable for CameraViewfinder's onBarcodeDetected prop
}
```

**Examples:**
```typescript
// In a component:
const handleIsbn = (isbn13: string) => { console.log(isbn13); };
const { processBarcode } = useIsbnScanner(handleIsbn);

// Valid ISBN-13 → callback fires with '9780306406157'
processBarcode('9780306406157');

// Valid ISBN-10 → callback fires with '9780306406157' (normalized)
processBarcode('0306406152');

// Invalid barcode → callback not fired
processBarcode('1234567890128');

// Same ISBN within 3s → callback not fired (deduplicated)
processBarcode('9780306406157');
```

## 5. Test Plan

### Test setup

- **File:** `__tests__/useIsbnScanner.test.ts`
- **Environment:** `@jest-environment jsdom` (docblock at file top)
- **Dependencies:** `renderHook` and `act` from `@testing-library/react`
- **Mock pattern:** Pass `jest.fn()` as `onIsbnScanned` callback, assert on call count and arguments

### Test specifications

1. **"forwards a valid ISBN-13 to the callback"**
   - Render hook with mock callback
   - Call `processBarcode('9780306406157')`
   - Assert callback called once with `'9780306406157'`

2. **"normalizes a valid ISBN-10 to ISBN-13 and forwards it"**
   - Render hook with mock callback
   - Call `processBarcode('0306406152')`
   - Assert callback called once with `'9780306406157'`

3. **"silently discards non-ISBN barcodes"**
   - Render hook with mock callback
   - Call `processBarcode('4006381333932')` (valid EAN-13 but not ISBN)
   - Call `processBarcode('1234567890')` (random string)
   - Assert callback never called

4. **"blocks duplicate ISBN within the cooldown window"**
   - Render hook with mock callback
   - Call `processBarcode('9780306406157')` → callback fires (call count 1)
   - Call `processBarcode('9780306406157')` immediately → callback not fired again (call count still 1)

5. **"allows duplicate ISBN after the cooldown expires"**
   - Render hook with mock callback
   - Call `processBarcode('9780306406157')` → callback fires
   - Use `jest.spyOn(Date, 'now')` to advance time by `SCAN_COOLDOWN_MS + 1` ms
   - Call `processBarcode('9780306406157')` → callback fires again (call count 2)

## 6. Implementation Order

1. **Install `@testing-library/react`** — Add dev dependency via npm. Required before tests can run.
2. **Create `hooks/useIsbnScanner.ts`** — Implement the hook with validation, normalization, and deduplication logic.
3. **Create `__tests__/useIsbnScanner.test.ts`** — Write unit tests for all five cases.
4. **Run tests** — Verify all tests pass (both existing `isbn.test.ts` and new `useIsbnScanner.test.ts`).

## 7. Verification Commands

```bash
# Install new dev dependency
npm install --save-dev @testing-library/react

# Run all tests (both isbn.test.ts and useIsbnScanner.test.ts)
npm test

# Run only the new hook test
npx jest __tests__/useIsbnScanner.test.ts

# TypeScript type check
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation 1: Test environment per-file override instead of global config change**

- **What the parent spec implies:** The existing `jest.config.js` uses `testEnvironment: 'node'`. Testing a React hook requires a DOM environment.
- **Why changing the global config is problematic:** Changing `testEnvironment` to `'jsdom'` globally would affect the existing pure-function tests in `isbn.test.ts` that run correctly in the `node` environment and don't need DOM overhead.
- **Alternative chosen:** Use a `/** @jest-environment jsdom */` docblock comment at the top of `useIsbnScanner.test.ts` to set the environment only for that test file. This is a standard Jest feature that allows per-file environment overrides without touching the global config or affecting other test files.

**Deviation 2: `@testing-library/react` instead of `@testing-library/react-hooks`**

- **What could be expected:** The standalone `@testing-library/react-hooks` package was historically used for testing hooks.
- **Why that approach is problematic:** `@testing-library/react-hooks` is deprecated and not compatible with React 19. The `renderHook` API has been merged into `@testing-library/react` since v13.
- **Alternative chosen:** Use `@testing-library/react` which includes `renderHook` natively and is compatible with React 19.2.0 already in the project's dependencies.