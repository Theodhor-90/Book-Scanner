I now have all the context needed. Let me produce the detailed implementation plan.

## 1. Deliverables

- **`navigation/TabNavigator.tsx`** (modified) — Add `tabBarIcon` configuration for all three tabs using Ionicons from `@expo/vector-icons`, with outline variants for inactive state and filled variants for active state.
- **`__tests__/navigation/TabNavigator.icons.test.tsx`** (new) — Tests verifying that all three tabs have `tabBarIcon` configured with correct Ionicons for active/inactive states.

## 2. Dependencies

- **`@expo/vector-icons`** — Already bundled with the Expo SDK (Expo 55). Imported directly; no `package.json` addition needed.
- **Phase 2 (Theming)** — Must be complete. `TabNavigator.tsx` already uses `useTheme()` and theme-aware `tabBarActiveTintColor`/`tabBarInactiveTintColor`. This task builds on that.

No new packages to install.

## 3. Implementation Details

### `navigation/TabNavigator.tsx`

**Current state:** The file imports `createBottomTabNavigator`, three screen components, and `useTheme`. It sets `tabBarActiveTintColor`, `tabBarInactiveTintColor`, and `tabBarStyle` in `screenOptions`, but has no `tabBarIcon` configuration on any `Tab.Screen`.

**Changes:**

1. Add import: `import { Ionicons } from '@expo/vector-icons';`
2. Add `options` prop to each `Tab.Screen` with a `tabBarIcon` function:

   - **Scanner tab**: `tabBarIcon: ({ color, focused }) =>` renders `<Ionicons name={focused ? 'scan' : 'scan-outline'} size={24} color={color} />`
   - **History tab**: `tabBarIcon: ({ color, focused }) =>` renders `<Ionicons name={focused ? 'time' : 'time-outline'} size={24} color={color} />`
   - **Settings tab**: `tabBarIcon: ({ color, focused }) =>` renders `<Ionicons name={focused ? 'settings' : 'settings-outline'} size={24} color={color} />`

3. The `color` parameter passed to `tabBarIcon` is automatically derived from `tabBarActiveTintColor`/`tabBarInactiveTintColor` by React Navigation, so the icons will inherit the theme-aware tint colors already configured.

4. Icon `size` is 24 — this is the standard tab bar icon size in React Navigation and matches the 8px grid (24 = 3 × 8).

**Exports:** No change (default export `TabNavigator` remains).

### `__tests__/navigation/TabNavigator.icons.test.tsx`

**Purpose:** Verify that all three tabs have `tabBarIcon` configured with the correct Ionicons, switching between outline (inactive) and filled (active) names.

**Structure:**
- Uses `@jest-environment jsdom` directive
- Mocks `react-native` (minimal: `View`, `Text`, `StyleSheet`, `useColorScheme`)
- Mocks `@react-navigation/bottom-tabs` to capture per-screen `options` — extend the existing pattern from `TabNavigator.theme.test.tsx` but capture screen-level options passed to `Tab.Screen` so `tabBarIcon` can be tested per-tab
- Mocks `@expo/vector-icons` to return a simple component that renders the `name`, `size`, and `color` props as data attributes
- Mocks screen components (ScannerScreen, HistoryScreen, SettingsScreen)
- Renders `TabNavigator` wrapped in `ThemeProvider`
- Tests:
  - Scanner tab `tabBarIcon` returns Ionicons with `name="scan"` when `focused=true`
  - Scanner tab `tabBarIcon` returns Ionicons with `name="scan-outline"` when `focused=false`
  - History tab `tabBarIcon` returns Ionicons with `name="time"` when `focused=true`
  - History tab `tabBarIcon` returns Ionicons with `name="time-outline"` when `focused=false`
  - Settings tab `tabBarIcon` returns Ionicons with `name="settings"` when `focused=true`
  - Settings tab `tabBarIcon` returns Ionicons with `name="settings-outline"` when `focused=false`

**Mock strategy for capturing per-screen options:**

The mock for `createBottomTabNavigator` returns a `Screen` component that stores its `options` in a map keyed by `name`. The test retrieves each screen's `options.tabBarIcon` function, calls it with `{ focused: true/false, color: '#000', size: 24 }`, and inspects the returned element's props.

```typescript
const screenOptionsMap: Record<string, any> = {};

jest.mock('@react-navigation/bottom-tabs', () => {
  const React = require('react');
  return {
    createBottomTabNavigator: () => ({
      Navigator: (props: any) =>
        React.createElement('div', { 'data-testid': 'tab-navigator' }, props.children),
      Screen: (props: any) => {
        screenOptionsMap[props.name] = props.options;
        return React.createElement('div', { 'data-testid': `screen-${props.name}` });
      },
    }),
  };
});
```

Mock for `@expo/vector-icons`:

```typescript
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  return {
    Ionicons: (props: any) => React.createElement('span', { 'data-icon-name': props.name, 'data-icon-size': props.size }),
  };
});
```

## 4. API Contracts

N/A — this task modifies a navigation component with no REST/HTTP surface. The only contract is the `tabBarIcon` function signature from React Navigation:

```typescript
tabBarIcon: ({ color, focused, size }: { color: string; focused: boolean; size: number }) => React.ReactNode
```

## 5. Test Plan

| Test | What it verifies |
|------|-----------------|
| Scanner tab icon name is `"scan"` when focused | Active state shows filled icon |
| Scanner tab icon name is `"scan-outline"` when not focused | Inactive state shows outline icon |
| History tab icon name is `"time"` when focused | Active state shows filled icon |
| History tab icon name is `"time-outline"` when not focused | Inactive state shows outline icon |
| Settings tab icon name is `"settings"` when focused | Active state shows filled icon |
| Settings tab icon name is `"settings-outline"` when not focused | Inactive state shows outline icon |

**Test setup:** `@jest-environment jsdom`, mocks for `react-native`, `@react-navigation/bottom-tabs`, `@expo/vector-icons`, and all three screen modules. `ThemeProvider` wrapper. Captured `screenOptionsMap` used to invoke `tabBarIcon` with controlled `focused` values.

**No additional tests needed** — the existing `TabNavigator.theme.test.tsx` already covers the theme-aware tint colors (which the icons inherit via the `color` parameter), and the no-hardcoded-colors test already covers color compliance.

## 6. Implementation Order

1. **`navigation/TabNavigator.tsx`** — Add `Ionicons` import and `tabBarIcon` options to all three `Tab.Screen` components
2. **`__tests__/navigation/TabNavigator.icons.test.tsx`** — Write tests verifying icon names for active/inactive states across all three tabs
3. **Run tests** — Verify all new and existing tests pass

## 7. Verification Commands

```bash
npx jest __tests__/navigation/TabNavigator.icons.test.tsx
npx jest __tests__/navigation/TabNavigator.theme.test.tsx
npx jest
```

## 8. Design Deviations

None.