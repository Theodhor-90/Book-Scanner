Good — confirmed: `react-native-gesture-handler` is NOT in the dependencies, screens live at `screens/`, and tests are in `__tests__/` (with subdirectories like `__tests__/storage/`). Now I have everything I need to produce the revised spec.

# Phase 2: History Screen

## Goal

Replace the History placeholder screen (created in Milestone 1) with a fully functional FlatList-based view of scan records sorted by most recent first, where each entry displays the ISBN and a formatted timestamp, individual entries can be removed via swipe-to-delete, all records can be cleared via a "Clear All" action with confirmation dialog, and an empty-state message is shown when no scan records exist.

## Design Decisions

1. **React Native FlatList for list rendering** — The History screen uses React Native's `FlatList` component for rendering scan records. FlatList provides virtualized rendering, which is important for potentially long scan histories, and integrates naturally with the `ScanRecord[]` array returned by the storage layer's `getAllScans()`.

2. **Swipeable rows via Animated API and PanResponder** — Swipe-to-delete is implemented using React Native's built-in `Animated` API with `PanResponder`. This avoids adding any new native dependencies — `react-native-gesture-handler` is not installed in the project and we do not want to introduce a new native dependency for this single interaction. The swipe implementation reveals a delete action (red background with "Delete" text) when the user swipes a row to the left past a threshold, and calls the repository's `deleteScan(id)` on confirmation.

3. **`Alert.alert` for Clear All confirmation** — The "Clear All" confirmation dialog uses React Native's built-in `Alert.alert` with Cancel and Confirm buttons. This provides a native-looking dialog on both iOS and Android without additional dependencies.

4. **User-friendly timestamp formatting** — Timestamps are displayed in a human-readable format (e.g., "Mar 6, 2026 at 2:30 PM") by parsing the ISO 8601 string from the `ScanRecord` and formatting it using `Date.prototype.toLocaleDateString` and `Date.prototype.toLocaleTimeString`. This avoids adding a date formatting library.

5. **Data loading on screen focus** — The scan record list is loaded from the repository when the History screen comes into focus (via React Navigation's `useFocusEffect`). This ensures the list reflects any new scans added since the last time the screen was viewed, without requiring a shared state provider in this phase.

## Tasks

1. **Build the History screen with FlatList** — Replace the History placeholder screen content in `screens/HistoryScreen.tsx` with a `FlatList` that renders scan records. Call `getAllScans()` from the storage repository on screen focus (using `useFocusEffect`) to load data. Each list item displays the ISBN and a formatted timestamp. The list is sorted by most recent first (the repository already prepends new records, so the array order is reverse chronological). Use `ScanRecord.id` as the `keyExtractor` value.

2. **Implement swipe-to-delete** — Build a `SwipeableRow` component using React Native's `Animated` API and `PanResponder` that wraps each list item. When the user swipes a row to the left beyond a threshold (e.g., 80px), reveal a red delete action area. When the delete action is tapped, call `deleteScan(id)` from the storage repository and remove the item from the displayed list by updating local state.

3. **Add Clear All action with confirmation** — Add a "Clear All" button accessible from the History screen (e.g., in the navigation header via `navigation.setOptions` or as a list footer). When pressed, display a confirmation dialog using `Alert.alert` with Cancel and Confirm options. On confirmation, call `clearAllScans()` from the storage repository and clear the displayed list.

4. **Implement empty state** — When the scan record list is empty (either initially or after clearing), display an appropriate message (e.g., "No scans yet") instead of a blank screen. This applies both when storage has no records and after the user clears all records.

5. **Write tests for the History screen** — Test the History screen's key behaviors: rendering a list of scan records with ISBN and timestamp, swipe-to-delete removing an entry, Clear All with confirmation clearing all entries, and empty state message displaying when no records exist.

## Exit Criteria

1. History screen displays all scan records in reverse chronological order
2. Each entry shows the ISBN and a human-readable formatted timestamp
3. Swiping a history entry deletes it from storage and removes it from the list
4. "Clear All" prompts for confirmation before deleting all records
5. Empty history state shows an appropriate message
6. Tests pass for History screen behaviors

## Dependencies

- **Phase 1 (Storage Layer)** — The repository module with `getAllScans()`, `deleteScan(id)`, and `clearAllScans()` must be available
- **Milestone 1 (Foundation)** — Navigation shell with the History tab/screen placeholder to replace

## Artifacts

- `screens/HistoryScreen.tsx` — the fully implemented History screen replacing the placeholder
- `__tests__/screens/HistoryScreen.test.tsx` — tests for the History screen