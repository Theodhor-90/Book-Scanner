# Task Plan — Apply theme tokens to the History screen

## 1. Overview

Replace all hardcoded color values in `screens/HistoryScreen.tsx` and `components/SwipeableRow.tsx` with theme tokens from `useTheme()`. Create a comprehensive theme test file verifying correct token usage in both light and dark modes.

## 2. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `screens/HistoryScreen.tsx` | Modify | Import `useTheme()`, replace all four hardcoded color values with theme tokens, convert static `StyleSheet` color properties to dynamic inline styles |
| 2 | `components/SwipeableRow.tsx` | Modify | Import `useTheme()`, replace both hardcoded color values (`#ff3b30`, `#fff`) with `destructive` and `background` theme tokens |
| 3 | `__tests__/screens/HistoryScreen.theme.test.tsx` | Create | Unit tests verifying both files consume correct theme tokens in light and dark modes, plus a source-level grep for hardcoded color literals |

## 3. Dependencies

- **t01 (completed)** — `ThemeContext`, `ThemeProvider`, `useTheme` hook, `lightTheme`/`darkTheme` objects exist in `contexts/ThemeContext.tsx`
- **t02 (completed)** — Scanner screen and sub-components already themed (establishes the pattern this task follows)
- **Milestone 3** — `screens/HistoryScreen.tsx` with FlatList, `components/SwipeableRow.tsx` with swipe-to-delete, `storage/scanRepository` with CRUD operations

## 4. Implementation Details

### 4.1 HistoryScreen.tsx — Color Mapping

Current hardcoded colors and their token replacements:

| Location | Current Value | Theme Token | Notes |
|----------|---------------|-------------|-------|
| `styles.item.borderBottomColor` | `'#eee'` | `theme.border` | light=#EEEEEE, dark=#38383A |
| `styles.timestamp.color` | `'#666'` | `theme.textSecondary` | light=#666666, dark=#ABABAB |
| `styles.clearAllText.color` | `'#ff3b30'` | `theme.destructive` | light=#FF3B30, dark=#FF453A |
| `styles.emptyText.color` | `'#999'` | `theme.textSecondary` | light=#666666, dark=#ABABAB |

Additionally, add explicit tokens for properties that currently inherit default (implicit white/black) colors:

| Location | Current Value | Theme Token | Notes |
|----------|---------------|-------------|-------|
| `styles.container` (no backgroundColor) | implicit | `theme.background` | Ensures screen background follows theme |
| `styles.item` (no backgroundColor) | implicit | `theme.surface` | List items get surface color |
| `styles.isbn` (no color) | implicit | `theme.text` | ISBN text explicitly themed |

### 4.2 HistoryScreen.tsx — Code Changes

**Step 1: Add import**

Add `useTheme` import at the top of the file:

```typescript
import { useTheme } from '../contexts/ThemeContext';
```

**Step 2: Call hook inside component**

At the top of `HistoryScreen()` function body:

```typescript
const theme = useTheme();
```

**Step 3: Replace static styles with dynamic styles**

Colors cannot remain in `StyleSheet.create` because they must change reactively. Move color properties to inline styles merged with the static layout styles. The `StyleSheet.create` block retains non-color properties (padding, flex, fontSize, fontWeight, etc.).

Updated `return` block with inline color styles:

```typescript
return (
  <View style={[styles.container, { backgroundColor: theme.background }]}>
    <FlatList
      data={scans}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ flexGrow: 1 }}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No scans yet</Text>
        </View>
      }
      renderItem={({ item }) => (
        <SwipeableRow onDelete={() => handleDelete(item.id)}>
          <View style={[styles.item, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            <Text style={[styles.isbn, { color: theme.text }]}>{item.isbn}</Text>
            <Text style={[styles.timestamp, { color: theme.textSecondary }]}>{formatTimestamp(item.timestamp)}</Text>
          </View>
        </SwipeableRow>
      )}
    />
  </View>
);
```

**Step 4: Update `headerRight` in `useLayoutEffect`**

The `clearAllText` style needs `theme.destructive`. Since the callback is inside the component, `theme` is in scope:

```typescript
useLayoutEffect(() => {
  navigation.setOptions({
    headerRight: scans.length > 0
      ? () => (
          <Pressable onPress={handleClearAll}>
            <Text style={[styles.clearAllText, { color: theme.destructive }]}>Clear All</Text>
          </Pressable>
        )
      : undefined,
  });
}, [navigation, scans.length, theme]);
```

Add `theme` to the dependency array since the header color depends on it.

**Step 5: Remove color properties from StyleSheet**

Updated `StyleSheet.create` block with all color values removed:

```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  item: {
    padding: 16,
    borderBottomWidth: 1,
  },
  isbn: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: 14,
    marginTop: 4,
  },
  clearAllText: {
    fontSize: 16,
    marginRight: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
});
```

### 4.3 SwipeableRow.tsx — Color Mapping

| Location | Current Value | Theme Token | Notes |
|----------|---------------|-------------|-------|
| `styles.deleteAction.backgroundColor` | `'#ff3b30'` | `theme.destructive` | light=#FF3B30, dark=#FF453A |
| `styles.deleteText.color` | `'#fff'` | `theme.background` | Uses background token for contrast against destructive bg (light=#FFFFFF, dark=#000000). In dark mode, `darkTheme.background` is `#000000` which provides high contrast against `#FF453A`. |

### 4.4 SwipeableRow.tsx — Code Changes

**Step 1: Add import**

```typescript
import { useTheme } from '../contexts/ThemeContext';
```

**Step 2: Call hook inside component**

At the top of `SwipeableRow()` function body:

```typescript
const theme = useTheme();
```

**Step 3: Apply inline color styles**

Update the `deleteAction` Pressable and `deleteText` Text to merge theme colors:

```typescript
<Pressable style={[styles.deleteAction, { backgroundColor: theme.destructive }]} onPress={onDelete}>
  <Text style={[styles.deleteText, { color: theme.background }]}>Delete</Text>
</Pressable>
```

**Step 4: Remove colors from StyleSheet**

```typescript
const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    position: 'relative',
  },
  deleteAction: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontWeight: 'bold',
  },
});
```

## 5. Test Specification

### 5.1 File: `__tests__/screens/HistoryScreen.theme.test.tsx`

Follows the exact pattern established by `__tests__/screens/ScannerScreen.theme.test.tsx` (t02):
- `mockColorScheme` variable controlling `useColorScheme` return value
- Custom `flattenStyle` helper to merge array styles
- `react-native` mock with `View`/`Text`/`Pressable`/`FlatList`/`Alert`/`Animated`/`PanResponder` as DOM elements with flattened styles
- `hexToRgb` helper for comparing rendered CSS color values against hex theme tokens
- `renderWithTheme` wrapper that wraps component in `ThemeProvider`
- Source-file grep test using `fs.readFileSync`

### 5.2 Mock Setup

```typescript
let mockColorScheme: 'light' | 'dark' | null = 'light';

jest.mock('react-native', () => {
  const React = require('react');
  return {
    View: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('div', { ...props, style: flat, ref, 'data-testid': props.testID });
    }),
    Text: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('span', { ...props, style: flat, ref });
    }),
    Pressable: React.forwardRef((props: any, ref: any) => {
      const flat = flattenStyle(props.style);
      return React.createElement('button', { onClick: props.onPress, style: flat, ref, 'data-testid': props.testID }, props.children);
    }),
    FlatList: ({ data, renderItem, keyExtractor, ListEmptyComponent, contentContainerStyle }: any) => {
      const React = require('react');
      if (!data || data.length === 0) {
        return React.createElement('div', { style: contentContainerStyle },
          typeof ListEmptyComponent === 'function' ? React.createElement(ListEmptyComponent) : ListEmptyComponent
        );
      }
      return React.createElement('div', { style: contentContainerStyle },
        data.map((item: any, index: number) => {
          const key = keyExtractor ? keyExtractor(item, index) : index;
          return React.createElement('div', { key }, renderItem({ item }));
        })
      );
    },
    Alert: { alert: jest.fn() },
    Animated: {
      Value: class { _value: number; constructor(v: number) { this._value = v; } setValue() {} },
      View: React.forwardRef((props: any, ref: any) => {
        return React.createElement('div', { ...props, ref });
      }),
      spring: () => ({ start: jest.fn() }),
    },
    PanResponder: { create: () => ({ panHandlers: {} }) },
    StyleSheet: { create: (s: any) => s },
    useColorScheme: () => mockColorScheme,
  };
});

jest.mock('../../storage/scanRepository', () => ({
  getAllScans: jest.fn().mockResolvedValue([
    { id: 'id-1', isbn: '9780306406157', timestamp: '2026-03-06T14:30:00.000Z' },
  ]),
  deleteScan: jest.fn().mockResolvedValue(true),
  clearAllScans: jest.fn().mockResolvedValue(true),
}));

const mockSetOptions = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void) => { cb(); },
  useNavigation: () => ({ setOptions: mockSetOptions }),
}));
```

### 5.3 Test Cases

| # | Test Name | Mode | Assertion |
|---|-----------|------|-----------|
| 1 | `HistoryScreen container uses theme.background in light mode` | light | Root `div` has `backgroundColor === hexToRgb(lightTheme.background)` |
| 2 | `HistoryScreen container uses theme.background in dark mode` | dark | Root `div` has `backgroundColor === hexToRgb(darkTheme.background)` |
| 3 | `List item uses theme.surface background in light mode` | light | Item `div` has `backgroundColor === hexToRgb(lightTheme.surface)` |
| 4 | `List item uses theme.border for separator in dark mode` | dark | Item `div` has `borderBottomColor === hexToRgb(darkTheme.border)` |
| 5 | `ISBN text uses theme.text in light mode` | light | `span` containing ISBN has `color === hexToRgb(lightTheme.text)` |
| 6 | `Timestamp text uses theme.textSecondary in dark mode` | dark | `span` containing timestamp has `color === hexToRgb(darkTheme.textSecondary)` |
| 7 | `Empty state text uses theme.textSecondary in light mode` | light | Render with empty data; `span` "No scans yet" has `color === hexToRgb(lightTheme.textSecondary)` |
| 8 | `SwipeableRow delete action uses theme.destructive background` | dark | `button` "Delete" has `backgroundColor === hexToRgb(darkTheme.destructive)` |
| 9 | `SwipeableRow delete text uses theme.background color` | light | `span` "Delete" has `color === hexToRgb(lightTheme.background)` |
| 10 | `Clear All header button uses theme.destructive in dark mode` | dark | Extract `headerRight` from `mockSetOptions` calls, render it inside `ThemeProvider`, assert `span` "Clear All" has `color === hexToRgb(darkTheme.destructive)` |
| 11 | `No hardcoded color literals remain in History screen source files` | n/a | Read `screens/HistoryScreen.tsx` and `components/SwipeableRow.tsx` with `fs.readFileSync`, scan each non-import/non-comment line against `/#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/`, assert no matches |

### 5.4 Test Implementation Notes

- Tests 1-10 use `renderWithTheme(<HistoryScreen />)` wrapped in `act(async () => { ... })` to resolve the async `getAllScans` call in `useFocusEffect`
- Test 10 extracts the `headerRight` render function from `mockSetOptions.mock.calls`, then renders it inside `<ThemeProvider>` with `mockColorScheme = 'dark'` to assert the destructive color
- Test 11 follows the exact pattern from `ScannerScreen.theme.test.tsx` lines 198-218: iterates source file lines, skipping `import` and `//` lines, asserts no match against the color regex
- For empty-state test (7), override `getAllScans` mock to return `[]` before rendering

## 6. Verification Commands

```bash
# TypeScript compilation check
npx tsc --noEmit

# Run the new theme test file only
npx jest __tests__/screens/HistoryScreen.theme.test.tsx --verbose

# Run the existing History screen tests to verify no regressions
npx jest __tests__/screens/HistoryScreen.test.tsx --verbose

# Run full test suite
npx jest --verbose

# Grep for any remaining hardcoded colors in the two modified files
grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\s*\(' screens/HistoryScreen.tsx components/SwipeableRow.tsx || echo "No hardcoded colors found"
```

## 7. Execution Order

1. Modify `components/SwipeableRow.tsx` — add `useTheme` import, call hook, apply inline styles, remove colors from StyleSheet
2. Modify `screens/HistoryScreen.tsx` — add `useTheme` import, call hook, apply inline styles to all elements, update `useLayoutEffect` deps, remove colors from StyleSheet
3. Create `__tests__/screens/HistoryScreen.theme.test.tsx` — full test file with all 11 test cases
4. Run TypeScript compilation check
5. Run new theme tests
6. Run existing History tests for regression check
7. Run full test suite
8. Run hardcoded color grep

## 8. Design Deviations

**Deviation 1: SwipeableRow theming**

- **Parent spec requires:** "Replace all hardcoded color values in the History screen — including … swipe-to-delete action" — this implies changes scoped to the History screen file(s).
- **Why the strict interpretation is problematic:** The swipe-to-delete action's hardcoded colors (`#ff3b30`, `#fff`) live in `components/SwipeableRow.tsx`, not in `screens/HistoryScreen.tsx`. Theming them requires modifying `SwipeableRow.tsx`.
- **Alternative chosen:** Modify `SwipeableRow.tsx` to consume `useTheme()` and apply theme tokens. This is the only correct approach since the colors are defined in that component, and the task spec's intent (theme all History-screen visual elements including swipe-to-delete) clearly requires it. The task spec's deliverable #2 ("Interactive element theming — Swipe-to-delete action") confirms this is expected.

**Deviation 2: Alert.alert dialog theming**

- **Parent spec requires:** "Clear All confirmation dialog — themed text, buttons (confirm button uses `destructive`, cancel uses standard token)"
- **Why this cannot be implemented:** `Alert.alert` is a native system dialog on both iOS and Android. React Native's `Alert.alert` does not accept color/style customization for dialog text or button colors — it delegates to the native OS alert. The `style: 'destructive'` option already renders the button in the OS-native destructive style (red on iOS). There is no React Native API to apply custom theme tokens to the Alert dialog's text or button colors.
- **Alternative chosen:** Keep the existing `Alert.alert` call unchanged with `style: 'destructive'` on the Clear All button. The native OS handles light/dark theming of system alerts automatically. Attempting to replace `Alert.alert` with a custom modal dialog would be over-engineering beyond the task scope and would change existing behavior.