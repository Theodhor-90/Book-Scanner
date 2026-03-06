## Phase: History Screen

### Goal

Replace the History placeholder screen (created in Milestone 1) with a fully functional, browsable list of scan records. Users can view their scan history, delete individual entries, or clear all history.

### Deliverables

- **FlatList of scan records** — Display all persisted scan records sorted by most recent first (reverse chronological order).
- **Entry display** — Each list item shows the ISBN and a human-readable formatted timestamp.
- **Swipe-to-delete** — Implement swipe gesture on individual entries to delete them from both the list and AsyncStorage.
- **Clear All action** — Provide a "Clear All" button/action that prompts the user with a confirmation dialog before deleting all records from storage and the list.
- **Empty state** — When no scan records exist, display an appropriate message (e.g., "No scans yet") instead of a blank screen.

### Technical Decisions & Constraints

- Use React Native's `FlatList` for performant list rendering (important for potentially long scan histories).
- Swipe-to-delete can use `react-native-gesture-handler` or a Swipeable component (already available via React Navigation dependencies from M01).
- Confirmation dialog for "Clear All" should use React Native's built-in `Alert.alert` with Cancel/Confirm buttons.
- Timestamps should be formatted in a user-friendly way (e.g., "Mar 6, 2026 at 2:30 PM").
- The screen reads data from the storage layer repository built in Phase 1.

### Dependencies

- **Phase 1 (Storage Layer)** — The repository module with `getAllScans()`, `deleteScan(id)`, and `clearAllScans()` must be available.
- **Milestone 1 (Foundation)** — Navigation shell with the History tab/screen placeholder to replace.