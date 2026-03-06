## Phase: ISBN Validation & Deduplication

### Goal

Validate scanned barcode values as ISBN-13 or ISBN-10 using checksum verification, normalize ISBN-10 to ISBN-13, and implement in-session deduplication to prevent repeated scans of the same book within a configurable cooldown window. This phase filters raw barcode data into verified ISBNs and prevents duplicate scan events during batch scanning.

### Deliverables

- ISBN-13 checksum validation function
- ISBN-10 checksum validation function
- ISBN-10 to ISBN-13 normalization function
- Non-ISBN barcodes (EAN-13/UPC-A values that fail ISBN checksum) are silently discarded
- In-session deduplication using an in-memory Map keyed by ISBN with a last-scanned timestamp
- Cooldown window defined as a code-level constant: `SCAN_COOLDOWN_MS = 3000` (3 seconds)
- The same ISBN becomes re-scannable after the cooldown expires
- Integration with the barcode detection callback from Phase 1 so that only validated, non-duplicate ISBNs are forwarded to downstream consumers

### Technical Decisions & Constraints

- Cooldown is 3 seconds, defined as a code-level constant — not user-configurable (Settings screen in M4 does not include a cooldown setting)
- ISBN-10 values must always be normalized to ISBN-13 before being passed downstream
- Deduplication is in-session only (in-memory Map) — full history deduplication is deferred to Milestone 3
- Non-ISBN EAN-13/UPC-A values are silently ignored (no error toast or UI indication)

### Dependencies

- **Phase 1 (Barcode Detection)**: Raw barcode values must be available from the frame processor callback