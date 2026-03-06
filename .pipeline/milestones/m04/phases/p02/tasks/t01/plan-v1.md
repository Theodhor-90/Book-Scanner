Now I have a complete picture of the codebase. Let me produce the task plan.

## 1. Deliverables

| # | File | Purpose |
|---|------|---------|
| 1 | `contexts/ThemeContext.tsx` | New file — `Theme` type interface, `lightTheme` and `darkTheme` constant objects, `ThemeContext`, `ThemeProvider` component, and `useTheme` hook |
| 2 | `App.tsx` | Modified — wrap the app root with `ThemeProvider` outside `NavigationContainer` |
| 3 | `__tests__/contexts/ThemeContext.test.tsx` | New file — unit tests verifying the theme context behavior |

## 2. Dependencies

- **`react-native` `useColorScheme`** — built-in hook, already available (React Native 0.83.2)
- **No new packages required** — `useColorScheme` is part of `react-native` core

Existing project dependencies consumed:
- `react` (19.2.0) — `createContext`, `useContext`, `useMemo`
- `@testing-library/react` — `renderHook`, `act` (already in devDependencies)

## 3. Implementation Details

### `contexts/ThemeContext.tsx`

**Purpose:** Single-file theme system following the `SettingsContext` pattern from Phase 1.

**Exports:**
- `Theme` — TypeScript interface with exactly eight properties: `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground` (all `string`)
- `lightTheme` — `Theme` constant with light-mode color values
- `darkTheme` — `Theme` constant with dark-mode color values
- `ThemeContext` — `React.Context<Theme>` created via `createContext`
- `ThemeProvider` — Component that reads `useColorScheme()`, selects the appropriate theme object, wraps children in `ThemeContext.Provider`
- `useTheme` — Hook that calls `useContext(ThemeContext)` and returns the current `Theme`

**Key logic:**

```typescript
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
```

**`Theme` interface:**
```typescript
export interface Theme {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  accent: string;
  destructive: string;
  border: string;
  badgeBackground: string;
}
```

**`lightTheme` constant:**
```typescript
export const lightTheme: Theme = {
  background: '#FFFFFF',
  surface: '#F2F2F7',
  text: '#000000',
  textSecondary: '#666666',
  accent: '#007AFF',
  destructive: '#FF3B30',
  border: '#EEEEEE',
  badgeBackground: 'rgba(0, 0, 0, 0.6)',
};
```

Color rationale — derived from the hardcoded values already in the codebase:
- `#FFFFFF` — standard white background
- `#F2F2F7` — iOS system grouped background (for card/surface areas)
- `#000000` — primary text on light background
- `#666666` — matches the existing `#666` secondary text used in HistoryScreen and SettingsScreen
- `#007AFF` — matches the existing iOS blue accent in PermissionDeniedFallback
- `#FF3B30` — matches the existing `#ff3b30` destructive red in HistoryScreen and SwipeableRow
- `#EEEEEE` — matches the existing `#eee` border color in HistoryScreen and SettingsScreen
- `rgba(0, 0, 0, 0.6)` — matches the existing badge background in ScanCounterBadge

**`darkTheme` constant:**
```typescript
export const darkTheme: Theme = {
  background: '#000000',
  surface: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#ABABAB',
  accent: '#0A84FF',
  destructive: '#FF453A',
  border: '#38383A',
  badgeBackground: 'rgba(255, 255, 255, 0.3)',
};
```

Color rationale — standard iOS dark mode system colors:
- `#000000` — pure black background (OLED-friendly)
- `#1C1C1E` — iOS dark mode secondary system background
- `#FFFFFF` — primary text on dark background
- `#ABABAB` — readable secondary text on dark background
- `#0A84FF` — iOS dark mode system blue
- `#FF453A` — iOS dark mode system red
- `#38383A` — iOS dark mode separator
- `rgba(255, 255, 255, 0.3)` — inverted semi-transparent badge for dark mode

**`ThemeContext`:**
```typescript
export const ThemeContext = createContext<Theme>(lightTheme);
```

Default value is `lightTheme` so that components render correctly even if (unexpectedly) consumed outside the provider. This matches a pragmatic approach — unlike `SettingsContext` which uses `undefined` default and throws, theme tokens should always resolve to a valid color to avoid render crashes.

**`ThemeProvider` component:**
```typescript
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const theme = useMemo(
    () => (colorScheme === 'dark' ? darkTheme : lightTheme),
    [colorScheme],
  );

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}
```

- Reads `useColorScheme()` — returns `'light'`, `'dark'`, or `null`
- Defaults to `lightTheme` when `null` (as required by the task spec)
- Uses `useMemo` to avoid unnecessary object allocation on re-renders
- When the device appearance changes, `useColorScheme()` triggers a re-render, which updates the context value, causing all `useTheme()` consumers to re-render with the new tokens

**`useTheme` hook:**
```typescript
export function useTheme(): Theme {
  return useContext(ThemeContext);
}
```

Simple one-liner since the context default is a valid `Theme` object (no `undefined` guard needed).

### `App.tsx`

**Modifications:**
- Import `ThemeProvider` from `./contexts/ThemeContext`
- Wrap the existing component tree with `<ThemeProvider>`, placed outside `<NavigationContainer>` but inside `<SettingsProvider>` (ThemeProvider has no dependency on SettingsProvider, so ordering between them is flexible; placing it inside SettingsProvider keeps the existing outermost wrapper unchanged)

**Updated structure:**
```tsx
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import TabNavigator from './navigation/TabNavigator';
import { SettingsProvider } from './contexts/SettingsContext';
import { ThemeProvider } from './contexts/ThemeContext';

export default function App() {
  return (
    <SettingsProvider>
      <ThemeProvider>
        <NavigationContainer>
          <TabNavigator />
          <StatusBar style="auto" />
        </NavigationContainer>
      </ThemeProvider>
    </SettingsProvider>
  );
}
```

### `__tests__/contexts/ThemeContext.test.tsx`

**Purpose:** Verify the theme context satisfies all verification criteria from the task spec.

**Test environment:** `jsdom` (declared via docblock, same pattern as `SettingsContext.test.tsx`)

**Mocks:**
- Mock `react-native` to provide a controllable `useColorScheme` implementation (the test environment is jsdom, not React Native runtime)

**Tests:**

| Test | What it verifies |
|------|-----------------|
| `lightTheme has all eight token properties` | The `lightTheme` object has exactly `background`, `surface`, `text`, `textSecondary`, `accent`, `destructive`, `border`, `badgeBackground`, and all values are strings |
| `darkTheme has all eight token properties` | Same check for `darkTheme` |
| `useTheme returns light theme when colorScheme is light` | When `useColorScheme` returns `'light'`, `useTheme()` returns `lightTheme` |
| `useTheme returns dark theme when colorScheme is dark` | When `useColorScheme` returns `'dark'`, `useTheme()` returns `darkTheme` |
| `useTheme defaults to light theme when colorScheme is null` | When `useColorScheme` returns `null`, `useTheme()` returns `lightTheme` |
| `useTheme returns a valid theme outside provider` | When called outside `ThemeProvider`, `useTheme()` returns `lightTheme` (the context default) — no throw |

**Implementation sketch:**

```typescript
/**
 * @jest-environment jsdom
 */

let mockColorScheme: 'light' | 'dark' | null = 'light';
jest.mock('react-native', () => ({
  useColorScheme: () => mockColorScheme,
}));

import React from 'react';
import { renderHook } from '@testing-library/react';
import { ThemeProvider, useTheme, lightTheme, darkTheme } from '../../contexts/ThemeContext';

const THEME_KEYS = [
  'background', 'surface', 'text', 'textSecondary',
  'accent', 'destructive', 'border', 'badgeBackground',
];

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('ThemeContext', () => {
  beforeEach(() => {
    mockColorScheme = 'light';
  });

  it('lightTheme has all eight token properties', () => {
    for (const key of THEME_KEYS) {
      expect(typeof (lightTheme as Record<string, unknown>)[key]).toBe('string');
    }
    expect(Object.keys(lightTheme)).toHaveLength(THEME_KEYS.length);
  });

  it('darkTheme has all eight token properties', () => {
    for (const key of THEME_KEYS) {
      expect(typeof (darkTheme as Record<string, unknown>)[key]).toBe('string');
    }
    expect(Object.keys(darkTheme)).toHaveLength(THEME_KEYS.length);
  });

  it('useTheme returns light theme when colorScheme is light', () => {
    mockColorScheme = 'light';
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).toEqual(lightTheme);
  });

  it('useTheme returns dark theme when colorScheme is dark', () => {
    mockColorScheme = 'dark';
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).toEqual(darkTheme);
  });

  it('useTheme defaults to light theme when colorScheme is null', () => {
    mockColorScheme = null;
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).toEqual(lightTheme);
  });

  it('useTheme returns a valid theme outside provider', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current).toEqual(lightTheme);
  });
});
```

## 4. API Contracts

**Consumer API:**

```tsx
import { useTheme } from '../contexts/ThemeContext';

function MyComponent() {
  const theme = useTheme();
  return <View style={{ backgroundColor: theme.background }} />;
}
```

**`Theme` interface shape:**
```typescript
interface Theme {
  background: string;   // Screen/page background
  surface: string;      // Elevated containers, cards
  text: string;         // Primary text
  textSecondary: string; // Secondary/subtitle text
  accent: string;       // Primary action color (buttons, links)
  destructive: string;  // Destructive action color (delete, clear)
  border: string;       // Separators, borders
  badgeBackground: string; // Scanner counter badge overlay
}
```

**Provider API:**
```tsx
import { ThemeProvider } from '../contexts/ThemeContext';

<ThemeProvider>
  {/* all children can call useTheme() */}
</ThemeProvider>
```

N/A for REST/HTTP.

## 5. Test Plan

**Test file:** `__tests__/contexts/ThemeContext.test.tsx`

**Setup:**
- Jest environment: `jsdom` (via docblock)
- Mock `react-native` to expose a controllable `useColorScheme` function
- Use `@testing-library/react` `renderHook` (same as SettingsContext tests)

| Test | What it verifies |
|------|-----------------|
| `lightTheme has all eight token properties` | `lightTheme` object contains all 8 keys, all string values |
| `darkTheme has all eight token properties` | `darkTheme` object contains all 8 keys, all string values |
| `useTheme returns light theme when colorScheme is light` | Provider selects `lightTheme` when `useColorScheme()` returns `'light'` |
| `useTheme returns dark theme when colorScheme is dark` | Provider selects `darkTheme` when `useColorScheme()` returns `'dark'` |
| `useTheme defaults to light theme when colorScheme is null` | Provider defaults to `lightTheme` when `useColorScheme()` returns `null` |
| `useTheme returns a valid theme outside provider` | Context default provides `lightTheme` — no crash outside provider |

## 6. Implementation Order

1. **`contexts/ThemeContext.tsx`** — Create the theme definition file with `Theme` interface, `lightTheme`, `darkTheme`, `ThemeContext`, `ThemeProvider`, and `useTheme`
2. **`App.tsx`** — Add `ThemeProvider` import and wrap the component tree
3. **`__tests__/contexts/ThemeContext.test.tsx`** — Write unit tests
4. **Run tests** — Verify all tests pass
5. **Run TypeScript check** — Verify no type errors

## 7. Verification Commands

```bash
# Run ThemeContext tests specifically
npx jest __tests__/contexts/ThemeContext.test.tsx

# Run all tests to ensure nothing is broken
npx jest

# TypeScript type check
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation: Context default value**

- **Phase spec implies:** Following the `SettingsContext` pattern, which uses `undefined` as the default context value and throws an error in the hook when consumed outside the provider.
- **Why that approach is problematic for theming:** Unlike settings (where missing context indicates a programming error), theme tokens are consumed in `StyleSheet`-like inline styles. If a component accidentally renders outside the provider during a transition or error boundary, a thrown error would crash the entire app. A theme context should always resolve to valid colors.
- **Alternative chosen:** Set `createContext<Theme>(lightTheme)` as the default value, and make `useTheme()` a simple `useContext(ThemeContext)` call with no `undefined` guard. This ensures every consumer always receives a valid `Theme` object, even outside the provider. The task spec says "default to light if null" for the `useColorScheme` case — this approach extends the same safety principle to the context default.