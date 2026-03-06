TypeScript compiles cleanly, all 38 tests pass.

- **`screens/HistoryScreen.tsx`** — Modified:
  - Added `contentContainerStyle={{ flexGrow: 1 }}` to FlatList for proper vertical centering
  - Added `ListEmptyComponent` rendering a centered "No scans yet" message
  - Added `emptyContainer` style (`flex: 1, alignItems: 'center', justifyContent: 'center'`)
  - Added `emptyText` style (`fontSize: 16, color: '#999'`)