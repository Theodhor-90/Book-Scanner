Now I have all the context I need. Let me produce the implementation plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `screens/HistoryScreen.tsx` | Modify | Add `ListEmptyComponent` to the existing FlatList to render an empty-state message when no scan records exist |

## 2. Dependencies

None. All required packages (`react-native`, `@react-navigation/native`) are already installed. No new dependencies are needed.

## 3. Implementation Details

### `screens/HistoryScreen.tsx` — Modify

**Purpose:** Add an empty-state view that displays when the `scans` array is empty, using FlatList's built-in `ListEmptyComponent` prop.

**Changes:**

1. **Add a `ListEmptyComponent` prop to the existing `FlatList`** at line 67. The component renders a `View` containing a `Text` element with the message "No scans yet". The view is centered both vertically and horizontally within the available space.

2. **Add styles for the empty state** to the existing `StyleSheet.create` call:
   - `emptyContainer`: `{ flex: 1, alignItems: 'center', justifyContent: 'center' }` — centers the message within the FlatList's area.
   - `emptyText`: `{ fontSize: 16, color: '#999' }` — subdued text style consistent with the existing `timestamp` color scheme.

3. **Add `contentContainerStyle` to the FlatList** with `{ flexGrow: 1 }` so the empty component can center vertically within the full available height (FlatList's scroll container must grow to fill the space for centering to work).

**No new exports, interfaces, or components are introduced.** The empty state is rendered inline via the `ListEmptyComponent` prop.

**Key logic:**
- FlatList automatically renders `ListEmptyComponent` when `data` is an empty array (`[]`), which is exactly the value of `scans` when there are no records (initial load returns `[]` from `getAllScans()`) or after `clearAllScans()` sets state to `[]`.
- No conditional logic is needed in the component body — FlatList handles the switching internally.

## 4. API Contracts

N/A — No new API surface is introduced. The component's props and exports remain unchanged.

## 5. Test Plan

No new test file is required by the task spec. The verification criteria are satisfied by the implementation itself and by manual/visual verification via the shell commands below. The phase spec lists tests as a separate task (t05), and this task's spec does not include test deliverables.

## 6. Implementation Order

1. **Add the `ListEmptyComponent` prop and `contentContainerStyle` to the FlatList** in `screens/HistoryScreen.tsx`
2. **Add the `emptyContainer` and `emptyText` styles** to the existing `StyleSheet.create` call

Both changes are in the same file and should be made together.

## 7. Verification Commands

```bash
# Verify TypeScript compiles without errors
npx tsc --noEmit

# Verify existing tests still pass
npx jest
```

## 8. Design Deviations

None.