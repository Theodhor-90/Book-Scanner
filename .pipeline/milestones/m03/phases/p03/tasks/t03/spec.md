# Task: Implement full-history duplicate checking

## Objective

Update the duplicate detection logic in the scanner's onScan flow to check the in-memory ISBN set (representing full persisted history) when the duplicate warning setting is enabled. When the setting is disabled, retain only the existing in-session cooldown deduplication from Milestone 2.

## Deliverables

- Layered deduplication: the existing in-session cooldown deduplication remains unconditional; full-history duplicate checking is an additional layer activated only when the duplicate warning setting is enabled
- A scan must pass both deduplication layers to be treated as a new, unique scan
- When a duplicate is detected against full history, the scan is flagged (but not silently dropped — it triggers a distinct visual indicator in t04)

## Files to Create or Modify

- `src/screens/ScannerScreen.tsx` (or equivalent scanner screen component) — update the onScan duplicate detection logic to add the full-history check
- Read the duplicate warning setting from the settings context/hook (created in Milestone 2 or Milestone 4 Phase 1)

## Implementation Details

- The existing in-session cooldown deduplication from Milestone 2 stays in place and runs unconditionally — do not remove or modify it
- After a scan passes the session cooldown check, add a second check: if the duplicate warning setting is enabled, look up the ISBN in the in-memory Set (hydrated in t01)
- If the ISBN is found in the in-memory set and the setting is enabled, mark the scan as a "history duplicate" — this should not silently discard the scan but rather flag it so that t04 can show a visual indicator
- If the duplicate warning setting is disabled, skip the full-history check entirely — only session cooldown applies
- The behavior should be: session cooldown duplicates are silently ignored (existing M2 behavior); history duplicates trigger a visual indicator but may or may not be persisted again (design decision: do NOT persist duplicates again — skip the `addScan()` call for history duplicates)
- Read the setting value using the existing settings context/hook from the project

## Dependencies

- **t01 (Hydrate in-memory ISBN set)** — The in-memory set must be populated for full-history lookups
- **t02 (Wire onScan to persist)** — The persistence flow must be in place so that duplicate detection can gate whether `addScan()` is called
- **Milestone 2 (Scanning & Feedback)** — Existing in-session cooldown deduplication and duplicate warning setting

## Verification Criteria

1. With duplicate warning setting enabled: scanning an ISBN that exists in persisted history flags it as a duplicate and does NOT persist it again
2. With duplicate warning setting disabled: scanning an ISBN that exists in persisted history treats it as a new scan (persists it, normal feedback)
3. In-session cooldown deduplication continues to work unconditionally regardless of the duplicate warning setting
4. A scan must pass both layers (session cooldown AND full-history, when enabled) to be treated as new
5. The duplicate flag is available for the visual indicator in t04