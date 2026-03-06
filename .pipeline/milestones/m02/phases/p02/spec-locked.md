# Phase 2: ISBN Validation & Deduplication

## Goal

Implement ISBN-13 and ISBN-10 checksum validation, ISBN-10 to ISBN-13 normalization, and in-session deduplication with a 3-second cooldown window, so that raw barcode strings from the Phase 1 `onBarcodeDetected` callback are filtered into verified, non-duplicate ISBN-13 values before reaching downstream consumers (Phase 3 feedback).

## Design Decisions

1. **Pure utility module for ISBN validation** — ISBN-13 checksum verification, ISBN-10 checksum verification, and ISBN-10 to ISBN-13 normalization will be implemented as pure functions in a dedicated `utils/isbn.ts` module. Pure functions with no side effects are straightforward to unit test and have no dependencies on React or native modules.

2. **Custom hook for deduplication** — In-session deduplication will be implemented as a `useIsbnScanner` hook in `hooks/useIsbnScanner.ts`. This hook accepts raw barcode values, runs them through ISBN validation, checks the deduplication map, and exposes a callback that yields only validated, non-duplicate ISBN-13 values. The hook encapsulates the in-memory `Map<string, number>` (ISBN → last-scanned timestamp) and the cooldown logic. Using a hook keeps stateful deduplication tied to the component lifecycle — the map is naturally cleared when the Scanner screen unmounts.

3. **Cooldown as a code-level constant** — The cooldown window is defined as `SCAN_COOLDOWN_MS = 3000` in `utils/isbn.ts`. This is a fixed constant, not user-configurable. The Settings screen in M4 does not include a cooldown setting.

4. **ISBN-10 always normalized to ISBN-13** — Any valid ISBN-10 barcode is converted to ISBN-13 before being passed downstream or checked against the deduplication map. All downstream consumers receive ISBN-13 exclusively.

5. **Non-ISBN barcodes silently discarded** — EAN-13 or UPC-A values that fail ISBN checksum verification produce no error, toast, or UI indication. They are dropped silently in the validation step.

6. **Integration point: `ScannerScreen` wires the hook** — `ScannerScreen.tsx` will replace the temporary `console.log` callback with the `useIsbnScanner` hook. The hook sits between `CameraViewfinder`'s `onBarcodeDetected` prop and the future Phase 3 feedback handler, receiving raw barcode strings and forwarding only validated, deduplicated ISBN-13 values via its own callback.

## Tasks

1. **Create ISBN validation and normalization utilities** — Create `utils/isbn.ts` with four exports: `isValidIsbn13(value: string): boolean` (checksum verification for 13-digit strings), `isValidIsbn10(value: string): boolean` (checksum verification for 10-digit strings, including `X` check digit), `normalizeToIsbn13(value: string): string` (converts a valid ISBN-10 to ISBN-13), and the constant `SCAN_COOLDOWN_MS = 3000`. Also create `__tests__/isbn.test.ts` with unit tests covering: valid ISBN-13, invalid ISBN-13 (bad checksum), valid ISBN-10, invalid ISBN-10, ISBN-10 with `X` check digit, ISBN-10 to ISBN-13 normalization correctness, and non-ISBN EAN-13/UPC-A values rejected. Deliverables: `utils/isbn.ts`, `__tests__/isbn.test.ts` with passing tests.

2. **Create `useIsbnScanner` hook with deduplication** — Create `hooks/useIsbnScanner.ts` that exports a `useIsbnScanner` hook. The hook returns an object with: a `processBarcode(rawValue: string): void` function (to be passed as `CameraViewfinder`'s `onBarcodeDetected`), and an `onIsbnScanned` callback registration (or accepted as a parameter) that fires only for validated, non-duplicate ISBN-13 values. Internally, the hook validates the raw value using `isValidIsbn13`/`isValidIsbn10`, normalizes ISBN-10 to ISBN-13, checks the in-memory `Map<string, number>` against `SCAN_COOLDOWN_MS`, and updates the map timestamp on successful pass-through. Add unit tests in `__tests__/useIsbnScanner.test.ts` covering: valid ISBN-13 passes through, valid ISBN-10 is normalized and passes through, invalid barcodes are discarded, duplicate within cooldown is blocked, duplicate after cooldown expires passes through. Deliverables: `hooks/useIsbnScanner.ts`, `__tests__/useIsbnScanner.test.ts` with passing tests.

3. **Integrate `useIsbnScanner` into `ScannerScreen`** — Update `screens/ScannerScreen.tsx` to use the `useIsbnScanner` hook. Replace the temporary `console.log` `handleBarcodeDetected` callback: wire `CameraViewfinder`'s `onBarcodeDetected` to the hook's `processBarcode`, and provide a callback for validated ISBNs that logs the validated ISBN-13 value (to be replaced by Phase 3 feedback). Deliverable: updated `ScannerScreen.tsx` where raw barcodes flow through validation and deduplication before reaching the screen-level handler.

## Exit Criteria

1. Valid ISBN-13 barcodes pass checksum verification and are forwarded to the screen-level callback
2. Valid ISBN-10 barcodes pass checksum verification and are normalized to ISBN-13 before forwarding
3. Non-ISBN EAN-13/UPC-A values (failing ISBN checksum) are silently discarded with no UI indication
4. The same ISBN scanned within the 3-second cooldown window is blocked from forwarding
5. The same ISBN scanned after the 3-second cooldown expires is forwarded again
6. Unit tests for ISBN validation, normalization, and deduplication logic pass

## Dependencies

- **Phase 1 (Barcode Detection) complete** — `CameraViewfinder` component (`components/CameraViewfinder.tsx`) with `onBarcodeDetected` callback prop surfacing raw barcode strings from the `useCodeScanner` hook, and `ScannerScreen` (`screens/ScannerScreen.tsx`) wired to receive those callbacks

## Artifacts

- `utils/isbn.ts` — ISBN-13 validation, ISBN-10 validation, ISBN-10 to ISBN-13 normalization, `SCAN_COOLDOWN_MS` constant
- `hooks/useIsbnScanner.ts` — Hook encapsulating ISBN validation, normalization, and in-session deduplication
- `__tests__/isbn.test.ts` — Unit tests for ISBN utility functions
- `__tests__/useIsbnScanner.test.ts` — Unit tests for the `useIsbnScanner` hook
- `screens/ScannerScreen.tsx` — Updated to use `useIsbnScanner` hook instead of direct `console.log`