# Task: Verify integration end-to-end

## Objective

Confirm that the full scanner-storage integration works correctly end-to-end: scanned ISBNs are persisted and appear in the History screen, the in-memory set stays in sync with storage, duplicate detection works correctly with the setting toggled on and off, and existing scan feedback (toast, haptic, sound) remains unaffected.

## Deliverables

- All integration points verified and any bugs discovered during verification are fixed
- The scanner-storage integration is fully functional and meets all Phase 3 exit criteria

## Files to Create or Modify

- Any files from t01–t04 that require bug fixes discovered during verification
- No new files expected unless test utilities are needed

## Verification Scenarios

1. **Persistence check**: Scan a barcode → verify the ISBN appears in the History screen without manual refresh → restart the app → verify the ISBN is still in the History screen
2. **In-memory set sync**: Scan ISBN "A" → scan ISBN "A" again (after cooldown) with duplicate warning enabled → verify it is flagged as duplicate → delete ISBN "A" from History → return to scanner → scan ISBN "A" again → verify it is treated as new (if the set re-hydrates on focus)
3. **Duplicate setting ON**: Enable duplicate warning → scan a barcode that is already in history → verify the distinct duplicate visual indicator appears → verify the ISBN is NOT persisted again (no duplicate entry in history)
4. **Duplicate setting OFF**: Disable duplicate warning → scan a barcode that is already in history → verify normal scan success toast appears → verify the ISBN IS persisted again (new entry in history)
5. **Session cooldown still works**: Scan the same barcode twice rapidly (within cooldown window) → verify the second scan is silently ignored regardless of the duplicate warning setting
6. **Feedback pipeline intact**: Scan a new barcode → verify toast, haptic, and sound all fire correctly → verify the session counter increments
7. **Error resilience**: If possible, simulate a storage failure → verify the app does not crash and scan feedback still works

## Dependencies

- **t01–t04** — All prior tasks in this phase must be completed
- **Phase 1 (Storage Layer)** and **Phase 2 (History Screen)** — Must be functional for end-to-end verification

## Exit Criteria (Phase 3 overall)

1. Every valid, non-duplicate scan is persisted to AsyncStorage via the storage layer repository
2. Scanned ISBNs appear in the History screen without requiring a manual refresh
3. When the duplicate warning setting is enabled, duplicate detection checks against the full persisted scan history
4. When the duplicate warning setting is disabled, only the existing in-session cooldown deduplication applies
5. Duplicate scans against full history display a visual indicator distinct from the normal scan success toast
6. Existing scan feedback (toast, haptic, sound) from Milestone 2 continues to function correctly