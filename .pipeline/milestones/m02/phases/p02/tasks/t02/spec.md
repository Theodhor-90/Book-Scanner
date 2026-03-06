# Task: Create useIsbnScanner hook with deduplication

## Objective

Create a custom React hook `hooks/useIsbnScanner.ts` that accepts raw barcode strings, runs them through ISBN validation and normalization, enforces in-session deduplication with a 3-second cooldown, and forwards only validated, non-duplicate ISBN-13 values to a callback. Also create comprehensive unit tests.

## Deliverables

- **`hooks/useIsbnScanner.ts`** — New file exporting `useIsbnScanner` hook. The hook:
  - Accepts an `onIsbnScanned` callback parameter (or similar pattern) that fires with validated, deduplicated ISBN-13 values
  - Returns (at minimum) a `processBarcode(rawValue: string): void` function suitable for passing to `CameraViewfinder`'s `onBarcodeDetected` prop
  - Internally validates raw values using `isValidIsbn13` and `isValidIsbn10` from `utils/isbn.ts`
  - Normalizes any valid ISBN-10 to ISBN-13 via `normalizeToIsbn13`
  - Maintains an in-memory `Map<string, number>` (ISBN-13 → last-scanned timestamp) for deduplication
  - Checks the map against `SCAN_COOLDOWN_MS` (3000ms) — blocks duplicate ISBNs within the cooldown, allows them after cooldown expires
  - Updates the map timestamp on each successful pass-through
  - The map is naturally cleared when the component unmounts (tied to hook lifecycle)
  - Silently discards non-ISBN barcodes (no error, no UI)

- **`__tests__/useIsbnScanner.test.ts`** — Unit tests covering:
  - Valid ISBN-13 barcode passes through and fires the callback with the ISBN-13 value
  - Valid ISBN-10 barcode is normalized to ISBN-13 and fires the callback
  - Invalid/non-ISBN barcodes are silently discarded (callback not fired)
  - Duplicate ISBN within the 3-second cooldown is blocked (callback not fired)
  - Duplicate ISBN after cooldown expires passes through (callback fired again)

## Implementation Details

- Import `isValidIsbn13`, `isValidIsbn10`, `normalizeToIsbn13`, and `SCAN_COOLDOWN_MS` from `utils/isbn.ts`
- Use `useRef` for the deduplication Map to persist across renders without triggering re-renders
- Use `useCallback` for `processBarcode` to maintain stable reference
- Use `Date.now()` for timestamps in the cooldown check
- Non-ISBN values that fail both `isValidIsbn13` and `isValidIsbn10` are dropped silently
- All downstream consumers receive ISBN-13 exclusively (never ISBN-10)

## Dependencies

- **Task 1** — Requires `utils/isbn.ts` with `isValidIsbn13`, `isValidIsbn10`, `normalizeToIsbn13`, and `SCAN_COOLDOWN_MS`

## Verification

1. `hooks/useIsbnScanner.ts` exports the hook with correct TypeScript types
2. All unit tests in `__tests__/useIsbnScanner.test.ts` pass
3. Hook correctly validates, normalizes, and deduplicates barcode values
4. The deduplication map uses ISBN-13 as keys (normalized before lookup)
5. Cooldown logic correctly blocks and then re-allows the same ISBN