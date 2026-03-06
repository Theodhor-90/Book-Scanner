Now I have everything I need. Let me produce the implementation plan.

## 1. Deliverables

- **`utils/isbn.ts`** — New file. Pure utility module exporting `isValidIsbn13`, `isValidIsbn10`, `normalizeToIsbn13`, and `SCAN_COOLDOWN_MS` constant.
- **`__tests__/isbn.test.ts`** — New file. Unit tests for all four exports from `utils/isbn.ts`.
- **`jest.config.js`** — New file. Jest configuration for the project (no test runner exists yet; required to run the unit tests).
- **`package.json`** — Modified. Add `jest`, `ts-jest`, `@types/jest` as dev dependencies and a `"test"` script.

## 2. Dependencies

- **`jest`** (dev) — Test runner. No test runner is currently configured in the project.
- **`ts-jest`** (dev) — TypeScript preprocessor for Jest, so `.ts` test files work without a separate build step.
- **`@types/jest`** (dev) — TypeScript type definitions for Jest globals (`describe`, `it`, `expect`).
- No new runtime dependencies required. All functions are pure with no external imports.

## 3. Implementation Details

### `utils/isbn.ts`

**Exports:**

```ts
export const SCAN_COOLDOWN_MS = 3000;
```

```ts
export function isValidIsbn13(value: string): boolean
```
- Returns `false` if `value.length !== 13` or contains non-digit characters.
- Computes checksum: iterate over the 13 digits, applying alternating weights of 1 and 3. Sum all weighted digits. Return `sum % 10 === 0`.

```ts
export function isValidIsbn10(value: string): boolean
```
- Returns `false` if `value.length !== 10`.
- First 9 characters must be digits (`0-9`). The 10th character may be a digit or `X` (case-insensitive, representing value 10).
- Computes checksum: multiply each position's value by its weight (10 down to 1), sum all products. Return `sum % 11 === 0`.

```ts
export function normalizeToIsbn13(value: string): string
```
- Assumes the caller has already verified the input is a valid ISBN-10 via `isValidIsbn10`.
- Takes the first 9 digits of the ISBN-10, prepends `978`.
- Computes the ISBN-13 check digit using the alternating 1/3 weight algorithm on the 12-digit prefix.
- Returns the 13-character ISBN-13 string.

### `__tests__/isbn.test.ts`

**Test groups:**

1. **`isValidIsbn13`**
   - `it('returns true for a valid ISBN-13')` — e.g., `9780306406157`
   - `it('returns false for an ISBN-13 with bad checksum')` — alter last digit of a known valid ISBN-13
   - `it('returns false for wrong length')` — 12-digit and 14-digit strings
   - `it('returns false for non-digit characters')` — e.g., `978030640615X`
   - `it('rejects a non-ISBN EAN-13 barcode')` — a valid EAN-13 product barcode (e.g., starting with `400`) that passes EAN-13 checksum but is not an ISBN — `isValidIsbn13` verifies the modular checksum regardless of prefix, so this tests a value whose checksum does not equal 0

2. **`isValidIsbn10`**
   - `it('returns true for a valid ISBN-10')` — e.g., `0306406152`
   - `it('returns false for an ISBN-10 with bad checksum')` — alter last digit
   - `it('handles X check digit correctly')` — e.g., `080442957X`
   - `it('returns false for wrong length')` — 9-digit and 11-digit strings
   - `it('returns false for non-digit characters in first 9 positions')` — e.g., `03064A6152`

3. **`normalizeToIsbn13`**
   - `it('converts a valid ISBN-10 to the correct ISBN-13')` — `0306406152` → `9780306406157`
   - `it('converts an ISBN-10 with X check digit to correct ISBN-13')` — `080442957X` → `9780804429573`

4. **`SCAN_COOLDOWN_MS`**
   - `it('equals 3000')` — verifies the constant value

### `jest.config.js`

```js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
};
```

Minimal configuration. `ts-jest` handles TypeScript compilation. `testEnvironment: 'node'` is appropriate because the ISBN utilities are pure functions with no DOM or React Native dependencies.

### `package.json` changes

- Add to `"scripts"`: `"test": "jest"`
- Add to `"devDependencies"`: `"jest"`, `"ts-jest"`, `"@types/jest"` (latest versions compatible with the project's TypeScript ~5.9)

## 4. API Contracts

```ts
import { isValidIsbn13, isValidIsbn10, normalizeToIsbn13, SCAN_COOLDOWN_MS } from '../utils/isbn';

isValidIsbn13('9780306406157'); // true
isValidIsbn13('9780306406158'); // false (bad checksum)

isValidIsbn10('0306406152');    // true
isValidIsbn10('080442957X');    // true (X check digit)

normalizeToIsbn13('0306406152'); // '9780306406157'

SCAN_COOLDOWN_MS; // 3000
```

N/A for REST/HTTP.

## 5. Test Plan

| Test | What it verifies |
|------|-----------------|
| `isValidIsbn13` returns true for valid ISBN-13 | Correct alternating 1/3 weight checksum algorithm |
| `isValidIsbn13` returns false for bad checksum | Checksum mismatch detection |
| `isValidIsbn13` returns false for wrong length | Length guard (not 13 digits) |
| `isValidIsbn13` returns false for non-digit characters | Input character validation |
| `isValidIsbn13` rejects non-ISBN EAN-13 barcode | A valid EAN-13 with mismatched checksum for ISBN is rejected |
| `isValidIsbn10` returns true for valid ISBN-10 | Correct weighted mod-11 checksum algorithm |
| `isValidIsbn10` returns false for bad checksum | Checksum mismatch detection |
| `isValidIsbn10` handles X check digit | `X` treated as value 10 in position 10 |
| `isValidIsbn10` returns false for wrong length | Length guard (not 10 chars) |
| `isValidIsbn10` returns false for non-digit in first 9 positions | Input character validation |
| `normalizeToIsbn13` converts ISBN-10 to correct ISBN-13 | Prefix `978` + recomputed check digit |
| `normalizeToIsbn13` converts ISBN-10 with X check digit | Normalization handles X-terminated ISBN-10 |
| `SCAN_COOLDOWN_MS` equals 3000 | Constant value matches spec |

**Test setup:** Install `jest`, `ts-jest`, and `@types/jest` as dev dependencies. Create `jest.config.js` with `ts-jest` preset and `node` test environment. Tests are located in `__tests__/isbn.test.ts`.

## 6. Implementation Order

1. **`package.json`** — Add `jest`, `ts-jest`, `@types/jest` dev dependencies and `"test"` script; run `npm install`.
2. **`jest.config.js`** — Create Jest configuration file.
3. **`utils/isbn.ts`** — Create the ISBN utility module with all four exports.
4. **`__tests__/isbn.test.ts`** — Create the unit test file covering all test cases.
5. **Run tests** — Execute `npm test` to verify all tests pass.

## 7. Verification Commands

```bash
npm install
npm test
npx tsc --noEmit
```

## 8. Design Deviations

**Jest setup addition:** The task spec lists `utils/isbn.ts` and `__tests__/isbn.test.ts` as deliverables but does not explicitly mention Jest configuration. However, the project currently has no test runner installed — there is no `jest`, `vitest`, or any testing framework in `package.json`, no `jest.config.*` file, and no `"test"` script. Since the task spec requires unit tests that pass (`__tests__/isbn.test.ts` with passing tests), and tests cannot pass without a test runner, adding `jest`, `ts-jest`, `@types/jest`, a `jest.config.js`, and a `"test"` script is a necessary prerequisite that is implicitly required by the deliverables. This is the minimal test infrastructure needed — no additional testing utilities, assertion libraries, or configuration beyond what is required to run pure TypeScript unit tests.