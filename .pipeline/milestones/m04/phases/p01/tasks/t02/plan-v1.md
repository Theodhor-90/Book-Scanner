Now I have a thorough understanding of the codebase. Let me produce the task plan.

## 1. Deliverables

| File | Action | Purpose |
|---|---|---|
| `App.tsx` | Modified | Import `SettingsProvider` from `contexts/SettingsContext` and wrap the existing component tree with `<SettingsProvider>` |
| `__tests__/App.test.tsx` | New file | Verify `SettingsProvider` wraps the navigation tree and `useSettings()` is accessible from descendant components |

## 2. Dependencies

- **t01 (completed)**: `contexts/SettingsContext.tsx` must exist, exporting `SettingsProvider` and `useSettings` — confirmed present on disk.
- **No new packages**: `@react-native-async-storage/async-storage`, `@react-navigation/native`, and `@testing-library/react` are already installed.

## 3. Implementation Details

### `App.tsx` (modified)

**Purpose**: Make the settings context available to all screens by wrapping the navigation tree.

**Changes**:
1. Add import: `import { SettingsProvider } from './contexts/SettingsContext';`
2. Wrap `<NavigationContainer>` (and its contents) with `<SettingsProvider>`:

```tsx
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import TabNavigator from './navigation/TabNavigator';
import { SettingsProvider } from './contexts/SettingsContext';

export default function App() {
  return (
    <SettingsProvider>
      <NavigationContainer>
        <TabNavigator />
        <StatusBar style="auto" />
      </NavigationContainer>
    </SettingsProvider>
  );
}
```

**Key decisions**:
- `SettingsProvider` is placed **outside** `NavigationContainer` so that all screens within the navigator tree can call `useSettings()`.
- `SettingsProvider` does not depend on navigation or any other provider, so it can safely be the outermost wrapper.
- `StatusBar` remains unchanged inside `NavigationContainer`; it does not consume settings context.

### `__tests__/App.test.tsx` (new file)

**Purpose**: Verify that `App.tsx` renders `SettingsProvider` wrapping the navigation tree, and that `useSettings()` is accessible from within a screen component.

**Approach**:
- Mock all native dependencies (`react-native`, `@react-navigation/native`, `@react-navigation/bottom-tabs`, screen components, `expo-status-bar`, `@react-native-async-storage/async-storage`).
- Render `<App />` and verify it renders without error.
- Use a mock screen component that calls `useSettings()` to confirm the provider is present (the hook throws if used outside `SettingsProvider`, so a successful render proves wiring is correct).
- Verify all three default setting values are `true`.

## 4. API Contracts

N/A — This task modifies the component tree structure only. No new exports, interfaces, or API surfaces are introduced. The `SettingsProvider` and `useSettings` contracts are defined by t01.

## 5. Test Plan

### Test file: `__tests__/App.test.tsx`

**Environment**: `@jest-environment jsdom` (matching existing test conventions for component tests in this codebase).

**Mocks required**:
- `@react-native-async-storage/async-storage` — `getItem` returns `null`, `setItem` returns `undefined` (matching t01 test pattern)
- `react-native` — minimal mock: `View` → `'div'`, `StyleSheet.create` → identity
- `@react-navigation/native` — `NavigationContainer` renders children directly
- `@react-navigation/bottom-tabs` — `createBottomTabNavigator` returns a navigator that renders the first screen component
- `expo-status-bar` — `StatusBar` renders `null`
- Screen components — `ScannerScreen` and `HistoryScreen` mocked to simple divs; `SettingsScreen` mocked to a component that calls `useSettings()` and renders the setting values, proving context access
- `react-native-vision-camera` — mocked (transitive dependency of ScannerScreen, but ScannerScreen itself is mocked so this may not be needed; included defensively)

**Tests**:

1. **`renders without crashing`** — Render `<App />`, assert no throw. This confirms `SettingsProvider` wraps `NavigationContainer` correctly (if missing, `useSettings()` inside the mock SettingsScreen would throw).

2. **`useSettings returns default values from within a screen`** — The mock SettingsScreen calls `useSettings()` and renders the three boolean values as text. Assert that `hapticFeedback`, `scanSound`, and `duplicateWarning` are all `true` in the rendered output.

3. **`existing navigation structure is preserved`** — Assert that the rendered output contains the mock screen content, confirming `TabNavigator` still renders inside `NavigationContainer` and screens are reachable.

## 6. Implementation Order

1. **Modify `App.tsx`** — Add the `SettingsProvider` import and wrap the component tree. This is a 2-line change (one import, one JSX wrapper pair).
2. **Create `__tests__/App.test.tsx`** — Write the test file with mocks and the three test cases described above.
3. **Run tests** — Execute `npx jest __tests__/App.test.tsx` to verify the new tests pass, and `npx jest` to verify no existing tests are broken.

## 7. Verification Commands

```bash
# Run only the new App test
npx jest __tests__/App.test.tsx

# Run all tests to ensure no regressions
npx jest

# TypeScript type check
npx tsc --noEmit
```

## 8. Design Deviations

None.