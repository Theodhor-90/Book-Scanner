## Phase: Scanner-Storage Integration

### Goal

Connect the barcode scanner's output to the persistence layer so that every valid scan is automatically saved, and expand duplicate detection from session-only to full persisted history when the duplicate warning setting is enabled.

### Deliverables

- **onScan persistence** — Wire the scanner's existing `onScan` callback to persist each new scan record to AsyncStorage via the storage layer repository (calling `addScan()` on every valid, non-duplicate scan).
- **Full-history duplicate checking** — Update the duplicate warning logic (built in M02) to check against the full persisted scan history (not just the current session) when the duplicate warning setting is enabled. When the setting is disabled, retain the existing in-session-only deduplication behavior.
- **Duplicate visual indicator** — Show a visual indicator on the scanner screen when a duplicate ISBN is detected against the full history (e.g., a different-colored toast, a warning badge, or a brief overlay message).

### Technical Decisions & Constraints

- The existing in-session deduplication cooldown (from M02) remains in place regardless of settings — the full-history check is an additional layer triggered by the duplicate warning setting.
- Full-history duplicate check should load stored ISBNs efficiently (e.g., maintain an in-memory set hydrated from storage on app launch or screen focus, rather than reading AsyncStorage on every scan).
- The duplicate visual indicator should be distinct from the normal scan success toast so the user clearly understands a duplicate was found.
- Must not break existing scan feedback (toast, haptic, sound) from M02 — the persistence and duplicate check integrate alongside the existing pipeline.

### Dependencies

- **Phase 1 (Storage Layer)** — Repository module for `addScan()` and `getAllScans()` to persist and read scan history.
- **Phase 2 (History Screen)** — History screen should reflect newly persisted scans (though no direct code dependency — both consume the same repository).
- **Milestone 2 (Scanning & Feedback)** — Working barcode scanner with `onScan` callback, in-session deduplication logic, duplicate warning setting support, and toast/haptic/sound feedback pipeline.