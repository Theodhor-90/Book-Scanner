Now I have full context. Let me produce the phase specification.

# Phase 2: History Screen

## Goal

Replace the History placeholder screen (created in Milestone 1) with a fully functional FlatList-based view of scan records sorted by most recent first, where each entry displays the ISBN and a formatted timestamp, individual entries can be removed via swipe-to-delete, all records can be cleared via a "Clear All" action with confirmation dialog, and an empty-state message is shown when no scan records exist.

## Design Decisions

1. **React Native FlatList for list rendering** — The History screen uses React Native's `FlatList` component for rendering scan records. FlatList provides virtualized rendering, which is important for potentially long scan histories, and integrates naturally with the `ScanRecord[]` array returned by the storage layer's `getAllScans()`.

2. **Swipeable rows via `react-native-gesture-handler`** — Swipe-to-delete is implemented using the `Swipeable` component from `react-native-gesture-handler`, which is already installed as a transitive dependency of React Navigation from Milestone 1. This avoids adding new native dependencies and provides smooth, native-feel swipe gestures.

3. **`Alert.alert` for Clear All confirmation** — The "Clear All" confirmation dialog uses React Native's built-in `Alert.alert` with Cancel and Confirm buttons. This provides a native-looking dialog on both iOS and Android without additional dependencies.

4. **User-friendly timestamp formatting** — Timestamps are displayed in a human-readable format (e.g., "Mar 6, 2026 at 2:30 PM") by parsing the ISO 8601 string from the `ScanRecord` and formatting it using `Date.prototype.toLocaleDateString` and `Date.prototype.toLocaleTimeString`. This avoids adding a date formatting library.

5. **Data loading on screen focus** — The scan record list is loaded from the repository when the History screen comes into focus (via React Navigation's `useFocusEffect`). This ensures the list reflects any new scans added since the last time the screen was viewed, without requiring a shared state provider in this phase.

## Tasks

1. **Build the History screen with FlatList** — Replace the History placeholder screen content with a `FlatList` that renders scan records. Call `getAllScans()` from the storage repository on screen focus to load data. Each list item displays the ISBN and a formatted timestamp. The list is sorted by most recent first (the repository already prepends new records, so the array order is reverse chronological). Use `ScanRecord.id` as the `keyExtractor` value.

2. **Implement swipe-to-delete** — Wrap each list item in a `Swipeable` component from `react-native-gesture-handler` that reveals a delete action when swiped. When the delete action is triggered, call `deleteScan(id)` from the storage repository and remove the item from the displayed list.

3. **Add Clear All action with confirmation** — Add a "Clear All" button accessible from the History screen (e.g., in the header or as a list footer). When pressed, display a confirmation dialog using `Alert.alert` with Cancel and Confirm options. On confirmation, call `clearAllScans()` from the storage repository and clear the displayed list.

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
- **Milestone 1 (Foundation)** — Navigation shell with the History tab/screen placeholder to replace, `react-native-gesture-handler` available as a React Navigation dependency

## Artifacts

- `app/screens/HistoryScreen.tsx` (or equivalent path matching the project's existing screen file structure) — the fully implemented History screen replacing the placeholder
- `__tests__/screens/HistoryScreen.test.tsx` — tests for the History screen