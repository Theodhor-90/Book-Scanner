I now have all the information needed to produce the plan. Let me review critical details:

- Test environment: default `node` (per jest.config.js), component tests use `@jest-environment jsdom` docblock
- Testing library: `@testing-library/react` (NOT `@testing-library/react-native`)
- React Native mock pattern: `jest.mock('react-native', () => ({View: 'div', Text: 'span', ...}))`
- The HistoryScreen uses: `useFocusEffect`, `useNavigation`, `Alert.alert`, `FlatList`, `Pressable`, `SwipeableRow`
- Storage mocking pattern: mock at module level with `jest.mock()`

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `__tests__/screens/HistoryScreen.test.tsx` | Create | Test file covering History screen's key behaviors: list rendering with ISBN and timestamp, swipe-to-delete removing an entry, Clear All with confirmation clearing all entries, and empty state message display |

## 2. Dependencies

No new packages required. All testing tools are already available:

- `jest` (v29.7.0) — test runner
- `ts-jest` (v29.3.4) — TypeScript transform
- `@testing-library/react` (v16.3.2) — component rendering and querying
- `jest-environment-jsdom` (v30.2.0) — browser-like DOM environment for component tests

## 3. Implementation Details

### `__tests__/screens/HistoryScreen.test.tsx`

**Purpose:** Verify that the History screen correctly renders scan records, handles deletion of individual entries, handles clearing all entries with confirmation, and displays an empty-state message when no records exist.

**Exports:** None (test file only).

**Mocks required:**

1. **`react-native`** — Mock the RN primitives used by `HistoryScreen` and `SwipeableRow`. Following the established pattern from `ScanCounterBadge.test.tsx`, map RN components to HTML equivalents:
   - `View` → `'div'`
   - `Text` → `'span'`
   - `Pressable` → A functional component that renders a `<button>` with `onClick` mapped to `onPress`, so button interactions can be tested
   - `FlatList` — A functional component that iterates `data`, calls `renderItem` for each element, calls `keyExtractor`, renders `ListEmptyComponent` when `data` is empty, and wraps output in a container with `contentContainerStyle`
   - `Alert` — Object with `alert` as a `jest.fn()` to capture confirmation dialogs
   - `StyleSheet` — `{ create: (s: any) => s }`
   - `Animated` — Provide `Value` class (stores number), `View` mapped to `'div'`, `spring` returning `{ start: jest.fn() }`
   - `PanResponder` — `{ create: () => ({ panHandlers: {} }) }`

2. **`../storage/scanRepository`** — Mock all four exports (`getAllScans`, `deleteScan`, `clearAllScans`, `hasIsbn`) as `jest.fn()` so tests can control return values per test case.

3. **`@react-navigation/native`** — Mock `useFocusEffect` to immediately invoke its callback (so data loads synchronously in tests) and `useNavigation` to return an object with a mock `setOptions` method.

**Test data:**

```typescript
const MOCK_SCANS: ScanRecord[] = [
  { id: 'id-1', isbn: '9780306406157', timestamp: '2026-03-06T14:30:00.000Z' },
  { id: 'id-2', isbn: '9780131103627', timestamp: '2026-03-06T10:15:00.000Z' },
];
```

**Test cases (4 total, mapping directly to the task spec's 4 required behaviors):**

1. **Renders a list of scan records with ISBN and formatted timestamp**
   - Setup: `getAllScans` resolves with `MOCK_SCANS`
   - Render `HistoryScreen`
   - Assert: both ISBNs (`'9780306406157'`, `'9780131103627'`) are present in the rendered output
   - Assert: formatted timestamps are present (the `formatTimestamp` function in the component produces strings like `"Mar 6, 2026 at 2:30 PM"` — verify with `toLocaleDateString`/`toLocaleTimeString` output or a substring match)

2. **Swipe-to-delete removes an entry**
   - Setup: `getAllScans` resolves with `MOCK_SCANS`, `deleteScan` resolves with `true`
   - Render `HistoryScreen`
   - Find and click the "Delete" button (exposed by `SwipeableRow`'s delete action `Pressable`)
   - Assert: `deleteScan` was called with `'id-1'`
   - Assert: after re-render, the deleted ISBN (`'9780306406157'`) is no longer in the document

3. **Clear All with confirmation clears all entries**
   - Setup: `getAllScans` resolves with `MOCK_SCANS`, `clearAllScans` resolves with `true`
   - Render `HistoryScreen`
   - Extract the `headerRight` renderer from `setOptions` mock calls and render it, then click the "Clear All" button
   - Assert: `Alert.alert` was called with the expected title, message, and two buttons (Cancel + Clear All)
   - Invoke the destructive button's `onPress` callback from the captured `Alert.alert` arguments
   - Assert: `clearAllScans` was called
   - Assert: after re-render, the list is empty (the empty-state message appears or ISBNs are gone)

4. **Empty state message displays when no records exist**
   - Setup: `getAllScans` resolves with `[]`
   - Render `HistoryScreen`
   - Assert: the text `"No scans yet"` is present in the rendered output

**Key logic details:**

- The `useFocusEffect` mock must invoke its callback argument immediately so data loading happens during render. Pattern: `useFocusEffect: (cb: () => void) => { cb(); }` — since the real `useFocusEffect` accepts a callback that returns a cleanup function, the mock just calls the callback.
- For the Clear All test, `navigation.setOptions` is called inside a `useLayoutEffect` with the `headerRight` render function. The test captures this via the mock's `.mock.calls` to extract and render the header button.
- After state updates (delete, clear all), use `act` + `waitFor` or re-query the DOM to verify the UI reflects the change.
- The `@jest-environment jsdom` docblock directive overrides the default `node` environment from `jest.config.js`, matching the established pattern in `ScanCounterBadge.test.tsx`.

## 4. API Contracts

N/A — This task creates a test file only; it does not introduce any new APIs or interfaces.

## 5. Test Plan

**Test setup:**

- Place the test file at `__tests__/screens/HistoryScreen.test.tsx`
- Use `@jest-environment jsdom` docblock
- All mocks declared via `jest.mock()` at file top level before imports
- `beforeEach`: clear all mocks, set default `getAllScans` to resolve with `MOCK_SCANS`
- `afterEach`: restore all mocks

**Per-test specification:**

| # | Test name | Setup | Action | Assertion |
|---|-----------|-------|--------|-----------|
| 1 | "renders scan records with ISBN and formatted timestamp" | `getAllScans` → `MOCK_SCANS` | Render `HistoryScreen` | Both ISBNs and formatted timestamps found in document |
| 2 | "swipe-to-delete removes the entry" | `getAllScans` → `MOCK_SCANS`, `deleteScan` → `true` | Click "Delete" button for first row | `deleteScan('id-1')` called; ISBN `'9780306406157'` removed from DOM |
| 3 | "Clear All with confirmation clears all entries" | `getAllScans` → `MOCK_SCANS`, `clearAllScans` → `true` | Render header right, click "Clear All", invoke confirm callback | `Alert.alert` called; `clearAllScans` called; list shows empty state |
| 4 | "shows empty state when no records exist" | `getAllScans` → `[]` | Render `HistoryScreen` | `"No scans yet"` text found in document |

## 6. Implementation Order

1. Create `__tests__/screens/HistoryScreen.test.tsx` with:
   - `@jest-environment jsdom` docblock
   - All `jest.mock()` declarations (react-native, scanRepository, @react-navigation/native)
   - Imports (React, render/screen/act/waitFor from @testing-library/react, HistoryScreen, Alert mock reference)
   - Test data constants (`MOCK_SCANS`)
   - `beforeEach` / `afterEach` hooks
   - Four test cases in order: list rendering, swipe-to-delete, Clear All confirmation, empty state

## 7. Verification Commands

```bash
# Run only the History screen tests
npx jest __tests__/screens/HistoryScreen.test.tsx --verbose

# Run all tests to ensure nothing is broken
npx jest --verbose
```

## 8. Design Deviations

**Deviation: FlatList mock renders items directly instead of virtualizing**

- **Parent spec requires:** FlatList-based rendering
- **Why deviation is needed:** In `jsdom`, React Native's `FlatList` does not render at all since it depends on native layout measurements. The test must mock `FlatList` as a simple component that maps over `data` and calls `renderItem` for each entry, rendering `ListEmptyComponent` when `data` is empty. This is standard practice for testing RN components in jsdom.
- **Alternative chosen:** A mock `FlatList` functional component that iterates over its `data` prop, invokes `renderItem({ item })` for each element, and renders `ListEmptyComponent` when the data array is empty. This faithfully tests the screen's rendering logic without requiring native layout.

**Deviation: Animated and PanResponder mocked as no-ops**

- **Parent spec requires:** Swipe-to-delete via `Animated` + `PanResponder`
- **Why deviation is needed:** In `jsdom`, `Animated.Value`, `Animated.spring`, and `PanResponder` have no meaningful behavior. Simulating a full pan gesture in jsdom is unreliable and brittle. The swipe-to-delete test instead directly clicks the "Delete" `Pressable` button that `SwipeableRow` always renders (it is positioned absolutely behind the row content), which is the actual user action that triggers deletion.
- **Alternative chosen:** Mock `Animated` and `PanResponder` as structural no-ops, and test the delete flow by clicking the delete button directly. This tests the meaningful behavior (deletion callback fires, state updates) without testing gesture physics.