# Task: Implement empty state

## Objective

Display an appropriate message (e.g., "No scans yet") when the scan record list is empty, instead of showing a blank screen.

## Deliverables

- An empty-state view displayed when no scan records exist
- Applies both when storage has no records initially and after the user clears all records

## Files to Modify

- `screens/HistoryScreen.tsx` — add empty state rendering logic

## Implementation Details

- When the scan record list is empty, render an appropriate empty-state message (e.g., "No scans yet") centered on the screen
- This can be implemented using FlatList's `ListEmptyComponent` prop for clean integration
- The empty state should appear in two scenarios:
  1. When the user first opens the History screen and no scans have been persisted
  2. After the user clears all records via the "Clear All" action (from t03)
- Style the empty state message to be visually clear and centered

## Dependencies

- **t01** — The FlatList-based History screen must be in place

## Verification Criteria

1. When no scan records exist, the History screen shows an empty-state message instead of a blank screen
2. After clearing all records, the empty-state message appears
3. The message is visually centered and readable
4. When records are added and the screen is revisited, the empty state is replaced by the FlatList content