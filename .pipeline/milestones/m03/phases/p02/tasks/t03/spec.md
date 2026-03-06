# Task: Add Clear All action with confirmation

## Objective

Add a "Clear All" button to the History screen that, when pressed, displays a native confirmation dialog and clears all scan records from storage upon confirmation.

## Deliverables

- A "Clear All" button accessible from the History screen
- A confirmation dialog using `Alert.alert` before clearing
- All records cleared from storage and the displayed list on confirmation

## Files to Modify

- `screens/HistoryScreen.tsx` — add the Clear All button and confirmation logic

## Implementation Details

- Place the "Clear All" button either in the navigation header (via `navigation.setOptions`) or as a list header/footer — choose whichever fits the current screen layout
- When pressed, display a confirmation dialog using React Native's `Alert.alert` with:
  - A clear warning message (e.g., "Clear All Scans?")
  - A Cancel button (default/cancel style)
  - A Confirm/Delete button (destructive style)
- On confirmation, call `clearAllScans()` from the storage repository
- After clearing, update local state to show an empty list (which will trigger the empty state from t04 if implemented)
- The button should be hidden or disabled when the list is already empty (optional UX improvement)

## Dependencies

- **t01** — The FlatList-based History screen must be in place
- **Phase 1 (Storage Layer)** — `clearAllScans()` must be available from the repository

## Verification Criteria

1. A "Clear All" button is visible and accessible on the History screen
2. Pressing it displays a native confirmation dialog with Cancel and Confirm options
3. Canceling the dialog does not delete any records
4. Confirming deletes all records from AsyncStorage (calls `clearAllScans()`)
5. The displayed list clears immediately after confirmation