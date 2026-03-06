# Task: Add duplicate visual indicator

## Objective

When a scan is identified as a duplicate against the full persisted history (as determined by t03), display a distinct visual indicator on the scanner screen that is clearly distinguishable from the normal scan success toast.

## Deliverables

- A visual indicator (e.g., differently-styled toast, warning badge, or overlay) shown on the scanner screen when a full-history duplicate is detected
- The indicator must be visually distinct from the normal scan success toast (different color, icon, or text)
- The existing scan feedback pipeline (toast, haptic, sound) for non-duplicate scans is not disrupted

## Files to Create or Modify

- `src/screens/ScannerScreen.tsx` (or equivalent scanner screen component) — add logic to show the duplicate indicator when the duplicate flag from t03 is set
- Possibly a new component for the duplicate indicator (e.g., `src/components/DuplicateToast.tsx` or a styled variant of the existing toast) — or modify the existing toast component to support a "duplicate" variant

## Implementation Details

- When t03 flags a scan as a full-history duplicate, show a distinct visual treatment instead of (or in addition to) the normal success toast
- Suggested approaches (pick one):
  - A toast with a different background color (e.g., amber/yellow warning vs. green success) and text like "Already scanned" or "Duplicate ISBN"
  - A warning badge/overlay that briefly appears on the scanner screen
- The indicator should auto-dismiss after a short duration (same timing as the normal toast, or slightly longer)
- Do not trigger the normal success toast for duplicate scans — replace it with the duplicate indicator
- Haptic and sound feedback behavior for duplicates: do not play the normal success haptic/sound for history duplicates (the scan was not "successful" in the new-scan sense)
- Ensure the indicator does not block or interfere with continued scanning (batch mode must continue working)

## Dependencies

- **t03 (Full-history duplicate checking)** — The duplicate flag/state must be set when a full-history duplicate is detected
- **Milestone 2 (Scanning & Feedback)** — Existing toast component and feedback pipeline

## Verification Criteria

1. When a full-history duplicate is detected (with duplicate warning setting enabled), a visually distinct indicator appears on the scanner screen
2. The indicator is clearly different from the normal scan success toast (different color, text, or style)
3. The indicator auto-dismisses and does not block continued scanning
4. Normal scan success toasts still appear correctly for non-duplicate scans
5. The existing feedback pipeline (haptic, sound) is not disrupted for non-duplicate scans