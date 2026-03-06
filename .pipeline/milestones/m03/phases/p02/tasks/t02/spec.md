# Task: Implement swipe-to-delete

## Objective

Build a `SwipeableRow` component using React Native's built-in `Animated` API and `PanResponder` that wraps each History list item, allowing the user to swipe left to reveal a delete action and remove individual scan records.

## Deliverables

- A reusable `SwipeableRow` component that wraps list items
- Swipe-left gesture reveals a red delete action area
- Tapping the delete action removes the record from storage and the displayed list

## Files to Create or Modify

- Create a `SwipeableRow` component (e.g., `components/SwipeableRow.tsx` or inline in `screens/HistoryScreen.tsx`)
- Modify `screens/HistoryScreen.tsx` — wrap each FlatList item with `SwipeableRow`

## Implementation Details

- Use React Native's `Animated` API with `PanResponder` — do NOT use `react-native-gesture-handler` or any other native gesture library (it is not installed in the project and must not be added)
- When the user swipes a row to the left past a threshold (e.g., 80px), reveal a red background with "Delete" text
- When the delete action is tapped, call `deleteScan(id)` from the storage repository
- After deletion, remove the item from the displayed list by updating local state in the History screen
- The row should snap back if the swipe doesn't pass the threshold

## Dependencies

- **t01** — The FlatList-based History screen must be in place so items can be wrapped with SwipeableRow
- **Phase 1 (Storage Layer)** — `deleteScan(id)` must be available from the repository

## Verification Criteria

1. Swiping a list item to the left reveals a red delete action area
2. Tapping the delete action removes the record from storage (calling `deleteScan`)
3. The deleted item is removed from the displayed list immediately
4. Incomplete swipes (below threshold) snap the row back to its original position
5. No new native dependencies are introduced