# Task: Write tests for the History screen

## Objective

Write tests that verify the History screen's key behaviors: rendering scan records, swipe-to-delete, Clear All with confirmation, and empty state display.

## Deliverables

- A test file covering all critical History screen behaviors
- All tests pass

## Files to Create

- `__tests__/screens/HistoryScreen.test.tsx` — tests for the History screen

## Implementation Details

- Test the following behaviors:
  1. **Rendering a list of scan records** — mock `getAllScans()` to return test data, verify each record's ISBN and formatted timestamp are rendered
  2. **Swipe-to-delete** — simulate a swipe gesture or tap on the delete action, verify `deleteScan(id)` is called and the entry is removed from the rendered list
  3. **Clear All with confirmation** — simulate pressing the Clear All button, verify the confirmation dialog appears (mock `Alert.alert`), simulate confirming, verify `clearAllScans()` is called and the list is cleared
  4. **Empty state** — mock `getAllScans()` to return an empty array, verify the empty-state message (e.g., "No scans yet") is displayed
- Mock the storage repository functions (`getAllScans`, `deleteScan`, `clearAllScans`)
- Mock React Navigation's `useFocusEffect` as needed
- Follow the existing test patterns in `__tests__/` (the project uses `__tests__/` subdirectories like `__tests__/storage/`)

## Dependencies

- **t01, t02, t03, t04** — All History screen features must be implemented before writing comprehensive tests

## Verification Criteria

1. Test file exists at `__tests__/screens/HistoryScreen.test.tsx`
2. Tests cover: list rendering, swipe-to-delete, Clear All confirmation, and empty state
3. All tests pass when run with the project's test runner
4. Storage repository functions are properly mocked (no actual AsyncStorage calls in tests)