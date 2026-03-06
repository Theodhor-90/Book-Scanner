# Task 4: Edge Case Handling

## Objective

Handle three edge cases: optimize the History screen FlatList for very long ISBN lists via windowing, prevent camera errors during app backgrounding/foregrounding, and verify rapid scanning performance.

## Deliverables

- Updated `screens/HistoryScreen.tsx` with FlatList performance props and fixed item height
- Updated `screens/ScannerScreen.tsx` (or a new `hooks/useAppState.ts` hook) with AppState-driven camera deactivation
- Verified rapid scanning behavior with any necessary throttle adjustments

## Implementation Details

### FlatList Windowing for Long Lists

- Tune the History screen FlatList by adding: `getItemLayout`, `maxToRenderPerBatch`, `windowSize`, and `removeClippedSubviews` props
- Use a fixed item height of 64px for `getItemLayout` — the history item layout must be constrained to exactly 64px tall:
  - 16px top padding + 16px ISBN text line + 8px marginTop (as corrected in Task 3) + 14px timestamp text line + remaining bottom padding to reach 64px
  - If the item contents risk clipping at 64px, adjust the fixed height constant during implementation, but the height must be explicitly fixed — no dynamic measurement
- Set `maxToRenderPerBatch` to 15
- Set `windowSize` to 10
- Set `removeClippedSubviews` to `true`

### Camera Backgrounding

- Add an `AppState` listener to the Scanner screen (or extract into a reusable `useAppState` hook) that tracks whether the app is in the foreground
- Combine with the existing `useIsFocused()` value so the camera is only active when both conditions are true: `isActive={isFocused && isAppInForeground}`
- This prevents camera errors when the app is backgrounded while on the Scanner tab
- This extends the existing `useIsFocused()` behavior already in ScannerScreen

### Rapid Scanning

- Verify that frame processor performance remains stable under rapid barcode presentation
- The existing cooldown/deduplication from Milestone 2 should prevent duplicate processing
- Add throttling guards only if testing reveals performance degradation

## Files to Modify

- `screens/HistoryScreen.tsx` — FlatList windowing props and fixed item height
- `screens/ScannerScreen.tsx` — AppState-driven camera deactivation
- Optionally: `hooks/useAppState.ts` — if extracting the AppState logic into a reusable hook

## Dependencies

- Depends on Task 3 — the `timestamp.marginTop` correction to 8px affects the fixed item height calculation for FlatList windowing
- Requires Phase 1 and Phase 2 to be complete
- Relies on Milestone 2's cooldown/deduplication logic for rapid scanning defense

## Verification Criteria

1. History screen FlatList has `getItemLayout` configured with a fixed item height
2. `maxToRenderPerBatch` is set to 15, `windowSize` to 10, `removeClippedSubviews` to `true`
3. Very long ISBN lists scroll smoothly on the History screen
4. App backgrounding while on the Scanner tab does not cause camera errors
5. App foregrounding after backgrounding re-activates the camera correctly
6. Camera `isActive` prop combines both `isFocused` and `isAppInForeground` conditions
7. Rapid scanning does not degrade app performance