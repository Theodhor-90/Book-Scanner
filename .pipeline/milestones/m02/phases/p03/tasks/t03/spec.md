# Task: Add session scan counter badge

## Objective

Display a badge in the top-right corner of the camera viewfinder showing the count of unique ISBNs scanned in the current session. The counter increments on each unique (non-duplicate) scan and resets when the Scanner screen component unmounts.

## Deliverables

- A visually distinct counter badge overlaid on the camera viewfinder in the top-right corner
- Counter increments by 1 on each unique, validated ISBN scan
- Counter does NOT increment on duplicate/cooldown scans
- Counter resets to 0 when the Scanner screen unmounts (e.g., app process killed)
- Counter persists across tab switches (tab navigator keeps Scanner screen mounted)

## Files to Create or Modify

- **`components/ScanCounterBadge.tsx`** — new component for the session scan counter badge (or integrate directly into `ScannerScreen.tsx` if simpler)
- **`screens/ScannerScreen.tsx`** — modify to wire counter state and overlay the badge on the `CameraViewfinder`

## Implementation Details

- Maintain a `scanCount` state (via `useState` or `useRef`) in `ScannerScreen` that starts at 0
- Increment `scanCount` on each successful, non-duplicate ISBN scan (same callback that triggers feedback in t02)
- The badge should be positioned absolutely in the top-right corner of the camera viewfinder area, styled with:
  - A semi-transparent or solid background (e.g., dark background with white text)
  - Rounded corners / circular shape
  - Readable font size (not too small on camera overlay)
  - Enough padding to be tappable/readable
- The counter resets naturally because it's component state — when the Scanner screen unmounts, the state is destroyed
- The tab navigator's default behavior keeps inactive tab screens mounted, so navigating away and back preserves the counter. Do not add any special logic for this; it's the default React Navigation behavior
- A "session" is defined as the lifetime of the Scanner screen mount — document this in a code comment if helpful

## Dependencies

- **Task t02** must be complete — the scan feedback logic and scan callback integration must be in place so the counter can hook into the same event
- Phase 1 and Phase 2 hooks must be operational for scans to flow through

## Verification Criteria

1. Badge appears in the top-right corner of the camera viewfinder
2. Badge shows "0" (or is hidden) when no scans have occurred
3. Badge increments by 1 on each unique ISBN scan
4. Badge does NOT increment on duplicate/cooldown scans
5. Navigating to History/Settings tab and back preserves the counter value
6. Counter resets to 0 after app is killed and relaunched
7. Badge is visually readable against the camera feed (sufficient contrast)
8. Badge does not interfere with camera viewfinder or barcode scanning