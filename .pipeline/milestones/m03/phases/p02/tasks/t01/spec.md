# Task: Build the History screen with FlatList

## Objective

Replace the History placeholder screen content in `screens/HistoryScreen.tsx` with a `FlatList` that renders scan records loaded from the storage repository.

## Deliverables

- A fully functional `FlatList`-based History screen that displays all persisted scan records
- Data is loaded from the storage repository on screen focus
- Each list item shows the ISBN and a human-readable formatted timestamp

## Files to Modify

- `screens/HistoryScreen.tsx` — replace placeholder content with FlatList implementation

## Implementation Details

- Call `getAllScans()` from the storage repository (built in Phase 1, `storage/scanRepository.ts`) when the screen comes into focus using React Navigation's `useFocusEffect` hook
- Store the loaded scan records in local component state
- Render a `FlatList` with each item displaying:
  - The ISBN string
  - A formatted timestamp (e.g., "Mar 6, 2026 at 2:30 PM") using `Date.prototype.toLocaleDateString` and `Date.prototype.toLocaleTimeString` — no external date library
- The list is sorted by most recent first (the repository already prepends new records, so array order is reverse chronological)
- Use `ScanRecord.id` as the `keyExtractor` value
- The `ScanRecord` type (with fields `id`, `isbn`, `timestamp`) is defined in the storage layer from Phase 1

## Dependencies

- **Phase 1 (Storage Layer)** — The repository module with `getAllScans()` and the `ScanRecord` type must be available
- **Milestone 1 (Foundation)** — Navigation shell with the History tab/screen placeholder

## Verification Criteria

1. History screen renders a scrollable list of scan records when records exist in storage
2. Each list item displays the ISBN and a human-readable formatted timestamp
3. List is ordered most-recent-first
4. Data refreshes when navigating to the History tab (useFocusEffect)
5. No placeholder content remains in the History screen