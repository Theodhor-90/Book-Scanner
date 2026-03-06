# Phase 3: Scanner-Storage Integration

## Goal

Wire the barcode scanner's onScan callback to persist each valid scan record to AsyncStorage via the storage layer repository, expand duplicate detection from session-only to full persisted history when the duplicate warning setting is enabled, and show a distinct visual indicator when a duplicate ISBN is detected against the full history.

## Design Decisions

1. **In-memory ISBN set for fast duplicate lookups** — Rather than reading AsyncStorage on every scan, the full persisted ISBN list is hydrated into an in-memory Set on app launch or scanner screen focus. This keeps duplicate checking fast and non-blocking during the scan flow.

2. **Layered deduplication** — The existing in-session cooldown deduplication from Milestone 2 remains in place unconditionally. The full-history duplicate check is an additional layer that activates only when the duplicate warning setting is enabled. A scan must pass both layers to be treated as a new, unique scan.

3. **Distinct duplicate visual indicator** — Duplicate scans detected against full history use a visually distinct treatment (e.g., different-colored toast or warning badge) so the user can clearly distinguish a duplicate notification from a normal scan success toast. The existing scan feedback pipeline (toast, haptic, sound) is not disrupted.

4. **Persistence integrated alongside existing feedback** — The call to the storage repository's `addScan()` is inserted into the existing onScan pipeline after validation and deduplication, alongside (not replacing) the existing toast/haptic/sound feedback from Milestone 2.

## Tasks

1. **Hydrate in-memory ISBN set from storage** — On scanner screen mount (or app launch), load all persisted scan records via `getAllScans()` and populate an in-memory Set of ISBNs. This set is used for O(1) full-history duplicate lookups during scanning.

2. **Wire onScan to persist scan records** — Modify the scanner's onScan callback to call the storage layer's `addScan()` for every valid, non-duplicate scan. After a successful persist, add the ISBN to the in-memory set so subsequent scans in the same session reflect the updated history.

3. **Implement full-history duplicate checking** — Update the duplicate detection logic to check the in-memory ISBN set (representing full persisted history) when the duplicate warning setting is enabled. When the setting is disabled, retain only the existing in-session cooldown deduplication from Milestone 2.

4. **Add duplicate visual indicator** — When a scan is identified as a duplicate against the full history, display a distinct visual indicator on the scanner screen (e.g., a differently-styled toast or warning overlay) that is clearly distinguishable from the normal scan success toast.

5. **Verify integration end-to-end** — Confirm that scanned ISBNs are persisted and appear in the History screen, that the in-memory set stays in sync with storage, that duplicate detection works correctly with the setting toggled on and off, and that existing scan feedback (toast, haptic, sound) remains unaffected.

## Exit Criteria

1. Every valid, non-duplicate scan is persisted to AsyncStorage via the storage layer repository
2. Scanned ISBNs appear in the History screen without requiring a manual refresh
3. When the duplicate warning setting is enabled, duplicate detection checks against the full persisted scan history
4. When the duplicate warning setting is disabled, only the existing in-session cooldown deduplication applies
5. Duplicate scans against full history display a visual indicator distinct from the normal scan success toast
6. Existing scan feedback (toast, haptic, sound) from Milestone 2 continues to function correctly

## Dependencies

- **Phase 1 (Storage Layer)** — Repository module providing `addScan()` and `getAllScans()` for persisting and reading scan records
- **Phase 2 (History Screen)** — Functional History screen that reads from the same storage repository (no direct code dependency, but scans persisted here must appear there)
- **Milestone 2 (Scanning & Feedback)** — Working barcode scanner with onScan callback, in-session deduplication logic, duplicate warning setting support, and toast/haptic/sound feedback pipeline

## Artifacts

- Modified scanner screen component with onScan persistence wiring and in-memory ISBN set hydration
- Updated duplicate detection logic supporting both session-only and full-history modes based on the duplicate warning setting
- Duplicate visual indicator component or styled toast variant on the scanner screen