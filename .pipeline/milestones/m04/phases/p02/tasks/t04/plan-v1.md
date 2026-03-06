Now I have all the context I need. Let me produce the plan.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `screens/SettingsScreen.tsx` | Modify | Import `useTheme()`, replace all five hardcoded color values with theme tokens, convert static `StyleSheet` color properties to dynamic inline styles |
| 2 | `__tests__/screens/SettingsScreen.theme.test.tsx` | Create | Unit tests verifying the Settings screen consumes correct theme tokens in both light and dark modes, plus a source-level grep for hardcoded color literals |

## 2. Dependencies

- **t01 (completed)** — `ThemeContext`, `ThemeProvider`, `useTheme` hook, `lightTheme`/`darkTheme` objects exist in `contexts/ThemeContext.tsx`
- **Phase 1 (m04/p01)** — `screens/SettingsScreen.tsx` with `useSettings()` integration and three toggle rows must be in place
- No new packages required — all dependencies (`@testing-library/react`, `jest`, `fs`, `path`) are already in `devDependencies`

## 3. Implementation Details

### 3.1 SettingsScreen.tsx — Color Mapping

Current hardcoded colors and their token replacements:

| Location | Current Value | Theme Token | Notes |
|----------|---------------|-------------|-------|
| `styles.container` (no background set) | implicit | `theme.background` | Must add `backgroundColor: theme.background` to `ScrollView` |
| `styles.sectionHeader.color` | `'#666'` | `theme.textSecondary` | light=#666666, dark=#ABABAB |
| `styles.row.borderBottomColor` | `'#eee'` | `theme.border` | light=#EEEEEE, dark=#38383A |
| `styles.rowLabel.color` | implicit (black by default) | `theme.text` | Must explicitly set to ensure dark mode works |
| `styles.rowSubtitle.color` | `'#666'` | `theme.textSecondary` | light=#666666, dark=#ABABAB |
| `Switch` `trackColor.true` | default iOS blue | `theme.accent` | Active track → accent token |

### 3.2 SettingsScreen.tsx — Implementation Approach

Follow the exact pattern established by t02 (ScannerScreen) and t03 (HistoryScreen):

1. Add `import { useTheme } from '../contexts/ThemeContext';` at the top
2. Inside the component body, call `const theme = useTheme();`
3. Remove hardcoded color values from the static `StyleSheet` — leave only non-color layout properties in `StyleSheet.create`
4. Apply theme-derived colors via inline styles merged with static styles using array syntax: `style={[styles.container, { backgroundColor: theme.background }]}`
5. Apply `trackColor` prop to all three `Switch` components: `trackColor={{ false: undefined, true: theme.accent }}`

### 3.3 Specific Changes in SettingsScreen.tsx

**ScrollView (container):**
```tsx
<ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
```

**Section header text:**
```tsx
<Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>
```
Remove `color: '#666'` from `styles.sectionHeader`.

**Toggle row:**
```tsx
<View style={[styles.row, { borderBottomColor: theme.border }]}>
```
Remove `borderBottomColor: '#eee'` from `styles.row`.

**Row label:**
```tsx
<Text style={[styles.rowLabel, { color: theme.text }]}>
```

**Row subtitle:**
```tsx
<Text style={[styles.rowSubtitle, { color: theme.textSecondary }]}>
```
Remove `color: '#666'` from `styles.rowSubtitle`.

**Switch controls (all three):**
```tsx
<Switch value={...} onValueChange={...} trackColor={{ false: undefined, true: theme.accent }} />
```

### 3.4 Test File — SettingsScreen.theme.test.tsx

Follow the exact test pattern from `__tests__/screens/ScannerScreen.theme.test.tsx` and `__tests__/screens/HistoryScreen.theme.test.tsx`:

- Use `@jest-environment jsdom` pragma
- Use a mutable `mockColorScheme` variable
- Mock `react-native` with the same `flattenStyle` helper, `View`→`div`, `Text`→`span`, `ScrollView`→`div`, `Switch`→`input` (or custom element exposing props), `StyleSheet.create` passthrough, and `useColorScheme` returning `mockColorScheme`
- Mock `../../contexts/SettingsContext` returning mock settings values
- Import and use `ThemeProvider`, `lightTheme`, `darkTheme` from `../../contexts/ThemeContext`
- Include `hexToRgb` helper and `renderWithTheme` wrapper

## 4. API Contracts

N/A — this task modifies only visual styling; no API surface is introduced or changed.

## 5. Test Plan

### Test Setup

- File: `__tests__/screens/SettingsScreen.theme.test.tsx`
- Environment: jsdom (via `@jest-environment jsdom` pragma)
- Mocks: `react-native` (View, Text, ScrollView, Switch, StyleSheet, useColorScheme), `../../contexts/SettingsContext`
- Wrapper: `renderWithTheme` using `ThemeProvider`

### Test Cases

| # | Test | What it verifies |
|---|------|-----------------|
| 1 | ScrollView uses `theme.background` in light mode | `container` div has `backgroundColor` equal to `lightTheme.background` |
| 2 | ScrollView uses `theme.background` in dark mode | `container` div has `backgroundColor` equal to `darkTheme.background` |
| 3 | Section header uses `theme.textSecondary` in light mode | `span` containing "Scan Preferences" has `color` equal to `lightTheme.textSecondary` |
| 4 | Section header uses `theme.textSecondary` in dark mode | `span` containing "Scan Preferences" has `color` equal to `darkTheme.textSecondary` |
| 5 | Row label uses `theme.text` in light mode | `span` containing "Haptic Feedback" has `color` equal to `lightTheme.text` |
| 6 | Row label uses `theme.text` in dark mode | `span` containing "Haptic Feedback" has `color` equal to `darkTheme.text` |
| 7 | Row subtitle uses `theme.textSecondary` in dark mode | `span` containing "Vibrate on successful scan" has `color` equal to `darkTheme.textSecondary` |
| 8 | Row border uses `theme.border` in light mode | Row `div` has `borderBottomColor` equal to `lightTheme.border` |
| 9 | Row border uses `theme.border` in dark mode | Row `div` has `borderBottomColor` equal to `darkTheme.border` |
| 10 | Switch uses `theme.accent` for active track color | Switch element receives `trackColor` with `true` key set to `theme.accent` |
| 11 | No hardcoded color literals remain in Settings screen source | Read `screens/SettingsScreen.tsx`, scan each non-import/non-comment line for `/#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/` — expect no matches |

## 6. Implementation Order

1. **Modify `screens/SettingsScreen.tsx`** — Import `useTheme`, call it in the component body, replace all hardcoded colors with theme tokens via inline style merging, add `trackColor` to all Switch components, remove color values from static StyleSheet
2. **Create `__tests__/screens/SettingsScreen.theme.test.tsx`** — Write the test file following the established sibling pattern, with all 11 test cases
3. **Run tests** — Execute `npx jest __tests__/screens/SettingsScreen.theme.test.tsx` and verify all pass
4. **Run full test suite** — Execute `npx jest` to ensure no regressions

## 7. Verification Commands

```bash
# Run Settings theme tests only
npx jest __tests__/screens/SettingsScreen.theme.test.tsx --verbose

# Run full test suite to check for regressions
npx jest

# TypeScript type check
npx tsc --noEmit

# Grep for remaining hardcoded colors in SettingsScreen.tsx (should return nothing)
grep -nE '#[0-9a-fA-F]{3,8}|rgba?\(' screens/SettingsScreen.tsx || echo "No hardcoded colors found"
```

## 8. Design Deviations

None.