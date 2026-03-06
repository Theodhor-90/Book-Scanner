# Task: Create ISBN validation and normalization utilities

## Objective

Create a pure utility module `utils/isbn.ts` with ISBN-13 and ISBN-10 checksum validation, ISBN-10 to ISBN-13 normalization, and the scan cooldown constant. Also create comprehensive unit tests.

## Deliverables

- **`utils/isbn.ts`** — New file with four exports:
  - `isValidIsbn13(value: string): boolean` — Checksum verification for 13-digit strings using the standard ISBN-13 alternating 1/3 weight algorithm
  - `isValidIsbn10(value: string): boolean` — Checksum verification for 10-character strings (digits 0-9, with `X` allowed as the check digit representing 10)
  - `normalizeToIsbn13(value: string): string` — Converts a valid ISBN-10 to its ISBN-13 equivalent (prepends `978`, drops the old check digit, computes new ISBN-13 check digit)
  - `SCAN_COOLDOWN_MS = 3000` — Constant defining the deduplication cooldown window in milliseconds (not user-configurable)

- **`__tests__/isbn.test.ts`** — Unit tests covering:
  - Valid ISBN-13 values pass `isValidIsbn13`
  - Invalid ISBN-13 values (bad checksum) fail `isValidIsbn13`
  - Valid ISBN-10 values pass `isValidIsbn10`
  - Invalid ISBN-10 values fail `isValidIsbn10`
  - ISBN-10 with `X` check digit is handled correctly
  - `normalizeToIsbn13` produces correct ISBN-13 from valid ISBN-10 input
  - Non-ISBN EAN-13/UPC-A values (valid EAN-13 barcodes that fail ISBN checksum) are rejected by `isValidIsbn13`

## Implementation Details

- All functions must be pure (no side effects, no React dependencies, no native module dependencies)
- ISBN-13 checksum: alternating weights of 1 and 3, sum mod 10 must equal 0
- ISBN-10 checksum: weights 10 down to 1, sum mod 11 must equal 0 (check digit `X` = 10)
- Normalization: strip ISBN-10 check digit, prepend `978`, compute new ISBN-13 check digit, append it
- These utilities will be consumed by the `useIsbnScanner` hook in Task 2

## Dependencies

- None (first task in this phase; depends only on the existing project structure from Milestone 1)

## Verification

1. `utils/isbn.ts` exports all four items with correct TypeScript types
2. All unit tests in `__tests__/isbn.test.ts` pass
3. Functions correctly distinguish ISBN barcodes from non-ISBN EAN-13/UPC-A barcodes
4. `normalizeToIsbn13` output matches known ISBN-10 → ISBN-13 conversions