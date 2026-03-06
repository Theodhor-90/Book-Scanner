I now have everything I need. Here is the complete implementation plan:

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `screens/HistoryScreen.tsx` | Modify | Add a "Clear All" button in the navigation header (via `navigation.setOptions`), a confirmation dialog using `Alert.alert`, and logic to call `clearAllScans()` and clear local state on confirmation. Hide the button when the list is empty. |

## 2. Dependencies

- **t01 (completed)** — FlatList-based History screen with `scans` state and `useFocusEffect` for loading data
- **t02 (completed)** — `SwipeableRow` component and per-item `handleDelete`
- **Phase 1 Storage Layer** — `clearAllScans()` function exported from `storage/scanRepository.ts` (already available)
- **No new packages required** — `Alert` is a built-in React Native module; `@react-navigation/native` and `@react-navigation/bottom-tabs` are already installed

## 3. Implementation Details

### `screens/HistoryScreen.tsx` (Modify)

**Purpose:** Add a "Clear All" header button with confirmation dialog.

**Changes:**

1. **Imports:** Add `Alert`, `Pressable` from `react-native`. Add `useNavigation` from `@react-navigation/native`. Add `clearAllScans` to the existing import from `../storage/scanRepository`.

2. **Navigation header button:** Use `useNavigation` to get the navigation object and call `navigation.setOptions` inside a `useLayoutEffect` to place a "Clear All" `Pressable` text button in the header right area. The `useLayoutEffect` depends on `scans.length` to conditionally show/hide the button — when `scans.length === 0`, set `headerRight` to `undefined` (no button); when `scans.length > 0`, render the "Clear All" button.

3. **Confirmation dialog:** Define a `handleClearAll` function that calls `Alert.alert` with:
   - Title: `"Clear All Scans?"`
   - Message: `"This will permanently delete all scan records."`
   - Buttons array:
     - `{ text: 'Cancel', style: 'cancel' }`
     - `{ text: 'Clear All', style: 'destructive', onPress: async () => { ... } }`
   - On confirm: call `await clearAllScans()`, then `setScans([])` to clear the local list.

4. **Styles:** Add a `clearAllText` style for the header button (color: `'#ff3b30'`, fontSize: 16, marginRight: 16).

**Exports:** Same default export `HistoryScreen` (no change to export shape).

**Key logic flow:**
```
User taps "Clear All" → handleClearAll() → Alert.alert shown
  → User taps Cancel → dialog dismissed, no action
  → User taps "Clear All" (destructive) → clearAllScans() → setScans([])
```

**`useLayoutEffect` for header configuration:**
```typescript
useLayoutEffect(() => {
  navigation.setOptions({
    headerRight: scans.length > 0
      ? () => (
          <Pressable onPress={handleClearAll}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </Pressable>
        )
      : undefined,
  });
}, [navigation, scans.length]);
```

## 4. API Contracts

**`clearAllScans()` (already exists in `storage/scanRepository.ts`):**
- Input: none
- Output: `Promise<boolean>` — `true` on success, `false` on error
- Side effect: Removes the `@book-scanner/scans` key from AsyncStorage

**`Alert.alert` (React Native built-in):**
- Input: `(title: string, message?: string, buttons?: AlertButton[])`
- Output: void (shows native dialog)

No new API surfaces are introduced by this task.

## 5. Test Plan

**Test file:** `__tests__/screens/HistoryScreen.test.tsx`

**Test environment:** jsdom (specified via docblock `@jest-environment jsdom`)

**Test setup:**
- Mock `react-native` to provide `View`, `Text`, `FlatList`, `Alert`, `Pressable`, `Animated`, `PanResponder`, `StyleSheet`
- Mock `@react-navigation/native` to provide `useFocusEffect` (calls callback immediately) and `useNavigation` (returns `{ setOptions: jest.fn() }`)
- Mock `../storage/scanRepository` to provide `getAllScans`, `deleteScan`, `clearAllScans` as jest functions
- Use `@testing-library/react` for rendering and assertions

**Tests:**

1. **"Clear All" button calls Alert.alert when pressed**
   - Setup: Mock `getAllScans` to return 2 records. Render `HistoryScreen`.
   - Capture the `headerRight` component passed to `navigation.setOptions`.
   - Render the `headerRight` component and simulate press.
   - Assert: `Alert.alert` was called with title `"Clear All Scans?"`, a cancel button, and a destructive button.

2. **Confirming Clear All calls clearAllScans and empties list**
   - Setup: Mock `getAllScans` to return 2 records. Render `HistoryScreen`.
   - Capture the `onPress` callback from the destructive button in the `Alert.alert` call.
   - Invoke it.
   - Assert: `clearAllScans` was called. After awaiting, `setOptions` is called again with `headerRight: undefined` (because scans become empty).

3. **Canceling Clear All does not delete records**
   - Setup: Mock `getAllScans` to return 2 records. Render `HistoryScreen`.
   - Trigger the alert and find the cancel button — do not call its onPress.
   - Assert: `clearAllScans` was never called. Records remain unchanged.

4. **"Clear All" button is hidden when list is empty**
   - Setup: Mock `getAllScans` to return `[]`. Render `HistoryScreen`.
   - Assert: `navigation.setOptions` was called with `headerRight: undefined`.

## 6. Implementation Order

1. Add `Alert`, `Pressable` imports and `clearAllScans` import to `screens/HistoryScreen.tsx`
2. Add `useNavigation` import and call it in the component
3. Add `useLayoutEffect` import from `react`
4. Implement `handleClearAll` function with `Alert.alert` confirmation dialog
5. Add `useLayoutEffect` that calls `navigation.setOptions` with conditional `headerRight`
6. Add `clearAllText` style to the `StyleSheet.create` block
7. Write tests in `__tests__/screens/HistoryScreen.test.tsx`

## 7. Verification Commands

```bash
# Run all tests
npx jest

# Run only the History screen test
npx jest __tests__/screens/HistoryScreen.test.tsx

# Type-check without emitting
npx tsc --noEmit

# Lint
npx expo lint
```

## 8. Design Deviations

**Deviation 1: Using `useNavigation` hook instead of screen component props**

- **Parent spec says:** "Place the Clear All button either in the navigation header (via `navigation.setOptions`) or as a list header/footer"
- **Issue:** The current `HistoryScreen` component is defined as a plain function `export default function HistoryScreen()` with no props — it does not receive `navigation` as a prop because `createBottomTabNavigator` in React Navigation v7 provides navigation context implicitly. The component would need to either accept typed props or use the `useNavigation` hook.
- **Chosen approach:** Use `useNavigation()` hook from `@react-navigation/native`, which is already a project dependency and avoids needing to type the screen props or modify the navigator configuration. This is the idiomatic approach for accessing navigation in function components that don't destructure props.

None of this changes behavior — it's a minor implementation detail consistent with the spec's intent of placing the button in the header.