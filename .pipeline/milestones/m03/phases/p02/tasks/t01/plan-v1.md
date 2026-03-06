I now have all the context I need. Let me produce the task plan.

## 1. Deliverables

- `screens/HistoryScreen.tsx` — Replace the existing placeholder content with a `FlatList`-based screen that loads scan records from the storage repository on focus and renders each entry with ISBN and formatted timestamp.

## 2. Dependencies

- `@react-navigation/native` (already installed) — provides `useFocusEffect` hook for reloading data on screen focus
- `storage/scanRepository.ts` (built in Phase 1) — provides `getAllScans()` returning `ScanRecord[]`
- `types/scan.ts` (built in Phase 1) — provides the `ScanRecord` interface (`id`, `isbn`, `timestamp`)
- No new packages to install.

## 3. Implementation Details

### screens/HistoryScreen.tsx

**Imports:**
- `React`, `useCallback`, `useState` from `react`
- `FlatList`, `StyleSheet`, `Text`, `View` from `react-native`
- `useFocusEffect` from `@react-navigation/native`
- `getAllScans` from `../storage/scanRepository`
- `ScanRecord` from `../types/scan`

**State:**
- `scans: ScanRecord[]` — local state holding the loaded scan records, initialized to `[]`

**Data loading:**
- Use `useFocusEffect` with a `useCallback` wrapping an async IIFE that calls `getAllScans()` and sets the result into `scans` state
- This ensures data refreshes each time the user navigates to the History tab

**FlatList configuration:**
- `data={scans}`
- `keyExtractor={(item) => item.id}`
- `renderItem` renders a `View` row containing:
  - A `Text` element displaying `item.isbn`
  - A `Text` element displaying the formatted timestamp
- `ListEmptyComponent` — a `View` with a `Text` element displaying "No scans yet" (this satisfies the empty-state requirement passively; the dedicated empty-state task t04 may refine this further, but the FlatList needs a `ListEmptyComponent` to avoid rendering a blank screen)

**Timestamp formatting:**
- Define a helper function `formatTimestamp(isoString: string): string` inside the module (not exported, not a separate file)
- Parse the ISO 8601 string: `const date = new Date(isoString)`
- Format using: `date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })` → e.g., "Mar 6, 2026"
- Combined with: `date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })` → e.g., "2:30 PM"
- Return: `${datePart} at ${timePart}` → e.g., "Mar 6, 2026 at 2:30 PM"

**Styles:**
- `container`: `flex: 1` (full screen)
- `item`: row styling with padding and a bottom border for visual separation
- `isbn`: `fontSize: 16`, `fontWeight: 'bold'`
- `timestamp`: `fontSize: 14`, `color: '#666'`, `marginTop: 4`
- `emptyContainer`: centered layout for the empty state
- `emptyText`: `fontSize: 16`, `color: '#999'`

**Complete component structure:**
```tsx
export default function HistoryScreen() {
  const [scans, setScans] = useState<ScanRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const records = await getAllScans();
        setScans(records);
      })();
    }, [])
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={scans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.isbn}>{item.isbn}</Text>
            <Text style={styles.timestamp}>{formatTimestamp(item.timestamp)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No scans yet</Text>
          </View>
        }
      />
    </View>
  );
}
```

## 4. API Contracts

N/A — this task modifies a screen component with no REST/HTTP API surface. The data contract is the existing `ScanRecord` interface:

```ts
interface ScanRecord {
  id: string;
  isbn: string;
  timestamp: string; // ISO 8601
}
```

The screen consumes `getAllScans(): Promise<ScanRecord[]>` from the storage repository.

## 5. Test Plan

Tests are NOT explicitly required by this task spec (task t05 handles History screen tests). The task's verification criteria are:

| Criterion | How to verify |
|-----------|---------------|
| Renders a scrollable list of scan records | Manual / future test in t05 |
| Each item shows ISBN and formatted timestamp | Manual / future test in t05 |
| List is ordered most-recent-first | Repository prepends; FlatList renders in array order |
| Data refreshes on tab navigation | `useFocusEffect` triggers reload |
| No placeholder content remains | Visual inspection — old "Scan history will appear here" text is removed |

No test file is a deliverable for this task.

## 6. Implementation Order

1. Read `types/scan.ts` and `storage/scanRepository.ts` to confirm the `ScanRecord` type and `getAllScans` signature (already done in planning)
2. Replace the content of `screens/HistoryScreen.tsx`:
   - Add imports (`useFocusEffect`, `FlatList`, `getAllScans`, `ScanRecord`)
   - Add `formatTimestamp` helper function
   - Replace the component body with FlatList-based implementation
   - Replace the `StyleSheet` with updated styles
3. Verify the app compiles with `npx tsc --noEmit`
4. Run existing tests to confirm no regressions: `npx jest`

## 7. Verification Commands

```bash
npx tsc --noEmit
npx jest
```

## 8. Design Deviations

None.