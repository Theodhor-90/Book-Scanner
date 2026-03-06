Both verification commands pass. Here's the summary:

- **`screens/HistoryScreen.tsx`** — Replaced placeholder content with FlatList-based implementation: imports `useFocusEffect`, `getAllScans`, `ScanRecord`; adds `formatTimestamp` helper; loads scans on focus via `useFocusEffect`; renders each record with ISBN and formatted timestamp; updated styles for list items.