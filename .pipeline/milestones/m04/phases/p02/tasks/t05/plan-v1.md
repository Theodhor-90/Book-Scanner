Now I have all the information needed. The key finding is that `navigation/TabNavigator.tsx` currently has zero theming applied — no `screenOptions`, no theme tokens, no active/inactive tint colors. This is the primary file to modify. And the audit shows all screens and components are already themed from t01–t04, so the "shared components audit" part should confirm no remaining hardcoded colors exist outside ThemeContext.tsx.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `navigation/TabNavigator.tsx` | Modify | Import `useTheme()`, add `screenOptions` to `Tab.Navigator` setting `tabBarActiveTintColor` → `theme.accent`, `tabBarInactiveTintColor` → `theme.textSecondary`, `tabBarStyle.backgroundColor` → `theme.surface`, and `tabBarStyle.borderTopColor` → `theme.border` |
| 2 | `__tests__/navigation/TabNavigator.theme.test.tsx` | Create | Unit tests verifying the tab bar consumes correct theme tokens in both light and dark modes, plus a full codebase grep confirming zero hardcoded color values remain in any screen/component/navigation file |

## 2. Dependencies

- **t01 (completed)** — `ThemeContext`, `ThemeProvider`, `useTheme` hook, `lightTheme`/`darkTheme` objects exist in `contexts/ThemeContext.tsx`
- **t02, t03, t04 (completed)** — All screens and components are already themed; this task focuses on the tab bar and performs the final audit
- **`@react-navigation/bottom-tabs`** — already installed (v7.15.5), provides `screenOptions` with `tabBarActiveTintColor`, `tabBarInactiveTintColor`, and `tabBarStyle`
- **No new packages required**

## 3. Implementation Details

### 3.1 `navigation/TabNavigator.tsx` — Tab Bar Theming

**Current state:** The file is 16 lines, imports `createBottomTabNavigator` and three screen components. The `Tab.Navigator` has zero configuration — no `screenOptions`, no theming.

**Changes:**

1. Add import: `import { useTheme } from '../contexts/ThemeContext';`
2. Inside the `TabNavigator` function body, call `const theme = useTheme();`
3. Add `screenOptions` prop to `<Tab.Navigator>` with the following properties:

| Property | Value | Rationale |
|----------|-------|-----------|
| `tabBarActiveTintColor` | `theme.accent` | Accent color for the active tab icon/label (light: `#007AFF`, dark: `#0A84FF`) |
| `tabBarInactiveTintColor` | `theme.textSecondary` | Secondary text color for inactive tabs (light: `#666666`, dark: `#ABABAB`) |
| `tabBarStyle.backgroundColor` | `theme.surface` | Surface color for the bar background (light: `#F2F2F7`, dark: `#1C1C1E`), providing contrast against the screen `background` token |
| `tabBarStyle.borderTopColor` | `theme.border` | Border token for the top edge separator (light: `#EEEEEE`, dark: `#38383A`) |

**Why `theme.surface` for background:** The phase spec says to use `surface` or `background` — whichever provides appropriate contrast. Since all screens use `theme.background` for their root view, using `theme.surface` for the tab bar provides a visual distinction between the content area and the navigation bar, which is the standard iOS/Android pattern.

**Resulting file structure:**

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ScannerScreen from '../screens/ScannerScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../contexts/ThemeContext';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
        },
      }}
    >
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
```

### 3.2 `__tests__/navigation/TabNavigator.theme.test.tsx` — Tests

**Test file structure** follows the established pattern from sibling theme tests (`SettingsScreen.theme.test.tsx`, `HistoryScreen.theme.test.tsx`, `ScannerScreen.theme.test.tsx`):

- `@jest-environment jsdom` pragma
- Mock `react-native` with controllable `mockColorScheme`
- Mock `@react-navigation/bottom-tabs` to capture `screenOptions` passed to `Tab.Navigator`
- Mock `@react-navigation/native` (for `NavigationContainer` if needed)
- Mock screen components as simple stubs
- Import `ThemeProvider`, `lightTheme`, `darkTheme` from `../../contexts/ThemeContext`
- Import `TabNavigator` from `../../navigation/TabNavigator`
- `hexToRgb` helper for color assertions
- `renderWithTheme` helper

**Mocking strategy for `@react-navigation/bottom-tabs`:**

Since `Tab.Navigator` is a complex component that requires a navigation context, we mock `createBottomTabNavigator` to return a simplified `Navigator` component that captures and exposes `screenOptions` for assertion. The mock `Navigator` renders a `<div>` with `data-testid="tab-navigator"` and stores the `screenOptions` as a JSON `data-screenoptions` attribute. The mock `Screen` renders its children or a simple stub.

**Mocking strategy for screen components:**

Mock all three screen components (`ScannerScreen`, `HistoryScreen`, `SettingsScreen`) as simple `<div>` stubs to avoid pulling in their dependencies (camera, async storage, etc.).

## 4. API Contracts

N/A — This task modifies visual styling configuration only. No new exports, props, or interfaces are introduced.

## 5. Test Plan

### Test Setup

- **Environment:** jsdom (via `@jest-environment jsdom` pragma)
- **Mocks:**
  - `react-native`: minimal mock with `useColorScheme` returning controllable `mockColorScheme`, `View`/`Text` mapped to HTML elements, `StyleSheet.create` passthrough
  - `@react-navigation/bottom-tabs`: mock `createBottomTabNavigator` returning a `Navigator` that captures `screenOptions` and a `Screen` stub
  - `@react-navigation/native`: mock `NavigationContainer` as a passthrough wrapper (if required by imports)
  - `../screens/ScannerScreen`, `../screens/HistoryScreen`, `../screens/SettingsScreen`: simple div stubs
- **Imports:** `ThemeProvider`, `lightTheme`, `darkTheme` from `../../contexts/ThemeContext`; `TabNavigator` from `../../navigation/TabNavigator`
- **Helper:** `renderWithTheme(ui)` wraps in `<ThemeProvider>`

### Per-Test Specification

| # | Test Name | Setup | Assertion |
|---|-----------|-------|-----------|
| 1 | `tabBarActiveTintColor uses theme.accent in light mode` | `mockColorScheme = 'light'`, render `TabNavigator` inside `ThemeProvider` | `screenOptions.tabBarActiveTintColor === lightTheme.accent` |
| 2 | `tabBarActiveTintColor uses theme.accent in dark mode` | `mockColorScheme = 'dark'`, render | `screenOptions.tabBarActiveTintColor === darkTheme.accent` |
| 3 | `tabBarInactiveTintColor uses theme.textSecondary in light mode` | `mockColorScheme = 'light'`, render | `screenOptions.tabBarInactiveTintColor === lightTheme.textSecondary` |
| 4 | `tabBarInactiveTintColor uses theme.textSecondary in dark mode` | `mockColorScheme = 'dark'`, render | `screenOptions.tabBarInactiveTintColor === darkTheme.textSecondary` |
| 5 | `tabBarStyle.backgroundColor uses theme.surface in light mode` | `mockColorScheme = 'light'`, render | `screenOptions.tabBarStyle.backgroundColor === lightTheme.surface` |
| 6 | `tabBarStyle.backgroundColor uses theme.surface in dark mode` | `mockColorScheme = 'dark'`, render | `screenOptions.tabBarStyle.backgroundColor === darkTheme.surface` |
| 7 | `tabBarStyle.borderTopColor uses theme.border in light mode` | `mockColorScheme = 'light'`, render | `screenOptions.tabBarStyle.borderTopColor === lightTheme.border` |
| 8 | `tabBarStyle.borderTopColor uses theme.border in dark mode` | `mockColorScheme = 'dark'`, render | `screenOptions.tabBarStyle.borderTopColor === darkTheme.border` |
| 9 | `active and inactive tint colors are distinct` | `mockColorScheme = 'light'`, render | `screenOptions.tabBarActiveTintColor !== screenOptions.tabBarInactiveTintColor` |
| 10 | `No hardcoded color literals remain in any screen, component, or navigation file` | Read all `.tsx` files from `screens/`, `components/`, `navigation/` directories via `fs` | For each file, no non-import/non-comment line matches `/#[0-9a-fA-F]{3,8}\b\|rgba?\s*\(/` |

### Rationale for Test 10

This is the "final sweep" test required by the task spec's verification criteria: "A full codebase search for hardcoded color values returns zero results in screen/component files." This follows the same pattern used in `SettingsScreen.theme.test.tsx` (test "No hardcoded color literals remain in Settings screen source"), but extends the scan to cover all production source directories. The `contexts/` directory is intentionally excluded since `ThemeContext.tsx` legitimately contains the color token definitions.

## 6. Implementation Order

1. **Modify `navigation/TabNavigator.tsx`** — Add `useTheme` import, call the hook, add `screenOptions` with the four theme token properties
2. **Create `__tests__/navigation/TabNavigator.theme.test.tsx`** — Write all 10 tests following the sibling test file conventions
3. **Run tests** — Execute `npx jest __tests__/navigation/TabNavigator.theme.test.tsx` to verify the tab bar theming tests pass
4. **Run full test suite** — Execute `npx jest` to verify no regressions across all existing tests
5. **Run TypeScript check** — Execute `npx tsc --noEmit` to verify type correctness

## 7. Verification Commands

```bash
# Run the new tab bar theme tests
npx jest __tests__/navigation/TabNavigator.theme.test.tsx

# Run the full test suite to check for regressions
npx jest

# Verify TypeScript compiles without errors
npx tsc --noEmit
```

## 8. Design Deviations

None.

The task spec prescribes:
- Setting `tabBarActiveTintColor` → `accent` — implemented as specified
- Setting `tabBarInactiveTintColor` → `textSecondary` — implemented as specified
- Setting `tabBarStyle.backgroundColor` → `surface` or `background` — choosing `surface` for appropriate contrast
- Optionally setting `tabBarStyle.borderTopColor` → `border` — included as it provides a clean visual separator

The task spec also requires a "shared components audit" and "navigation header theming (if applicable)." The audit (implemented as test 10) confirms all screens, components, and navigation files are free of hardcoded colors after t01–t04. No navigation headers currently exist in the codebase (the tab navigator does not configure `headerShown` or header styles — screens use the default React Navigation headers which inherit the navigation theme), so no header theming changes are needed. If the default headers need theming, this would be handled through React Navigation's `theme` prop on `NavigationContainer`, but the task spec limits scope to the tab bar `screenOptions`, so no deviation is required.