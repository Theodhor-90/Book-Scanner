Now I have a thorough understanding of the codebase. Let me produce the implementation plan.

## 1. Deliverables

| File | Action | Purpose |
|---|---|---|
| `screens/SettingsScreen.tsx` | Modified | Replace placeholder content with functional settings screen containing "Scan Preferences" section header and three toggle rows (Haptic Feedback, Scan Sound, Duplicate ISBN Warning), each wired to `useSettings` |
| `__tests__/screens/SettingsScreen.test.tsx` | New file | Unit tests verifying the settings screen renders all three toggles with correct labels, subtitles, and Switch components, and that toggling each switch calls the corresponding setter |

## 2. Dependencies

- **t01** (`contexts/SettingsContext.tsx`) — `useSettings` hook must exist and export `hapticFeedback`, `scanSound`, `duplicateWarning` booleans and their setters
- **t02** (`App.tsx`) — `SettingsProvider` must wrap the component tree so `useSettings()` resolves from within the Settings screen
- **No new packages** — React Native's built-in `Switch`, `View`, `Text`, `ScrollView`, and `StyleSheet` are sufficient; no additional installs required

## 3. Implementation Details

### `screens/SettingsScreen.tsx` (modified)

**Purpose:** Functional settings screen with three toggle rows wired to the settings context.

**Imports:**
- `React` from `react`
- `{ ScrollView, StyleSheet, Switch, Text, View }` from `react-native`
- `{ useSettings }` from `../contexts/SettingsContext`

**Component structure:**
```
ScrollView (container)
  └── View (section)
        ├── Text "Scan Preferences" (section header)
        ├── SettingRow: "Haptic Feedback" / "Vibrate on successful scan" / Switch → setHapticFeedback
        ├── SettingRow: "Scan Sound" / "Play sound on successful scan" / Switch → setScanSound
        └── SettingRow: "Duplicate ISBN Warning" / "Warn when scanning a previously scanned ISBN" / Switch → setDuplicateWarning
```

**Each toggle row** is a `View` containing:
- Left side: `Text` for the label (bold, 16px) and `Text` for the subtitle (14px, secondary color)
- Right side: React Native `Switch` with `value` bound to the corresponding boolean and `onValueChange` bound to the corresponding setter

**No extracted sub-component** — the three rows are rendered inline in the component JSX. Since there are exactly three static rows, inline rendering is simpler and matches the task spec's requirement ("Each row is a `View` containing…").

**Styling approach:** `StyleSheet.create` with styles for `container`, `section`, `sectionHeader`, `row`, `rowTextContainer`, `rowLabel`, `rowSubtitle`. Follows the existing codebase pattern (e.g., `HistoryScreen.tsx` uses `StyleSheet.create` with hardcoded colors and direct numeric spacing).

### `__tests__/screens/SettingsScreen.test.tsx` (new file)

**Purpose:** Verify the settings screen renders correctly and toggle interactions work.

**Test environment:** jsdom (via `@jest-environment jsdom` docblock, matching existing test pattern)

**Mocks required:**
- `react-native` — mock `View`, `Text`, `ScrollView`, `Switch`, `StyleSheet` (matching the HistoryScreen test pattern of mapping to HTML elements)
- `../contexts/SettingsContext` — mock `useSettings` to return controllable values and jest.fn() setters

**Test approach:** Render `SettingsScreen` directly (not through App/navigation), mock `useSettings` to provide values and spy setters. Verify DOM output for labels, subtitles, and Switch interactions.

## 4. API Contracts

N/A — This task modifies a screen component with no external API surface. The only contract is the `useSettings()` hook interface already defined in t01:

```typescript
interface SettingsContextValue {
  hapticFeedback: boolean;
  scanSound: boolean;
  duplicateWarning: boolean;
  setHapticFeedback: (value: boolean) => void;
  setScanSound: (value: boolean) => void;
  setDuplicateWarning: (value: boolean) => void;
}
```

## 5. Test Plan

### Test file: `__tests__/screens/SettingsScreen.test.tsx`

**Setup:**
- Mock `react-native` with HTML-element stubs for `View` (`div`), `Text` (`span`), `ScrollView` (`div`), `Switch` (custom: renders an `<input type="checkbox">` with `checked` bound to `value` and `onChange` calling `onValueChange`), and `StyleSheet.create` (identity function)
- Mock `useSettings` from `../../contexts/SettingsContext` returning default `true` values and `jest.fn()` setters
- Use `@testing-library/react` for rendering and assertions (matching existing test patterns)

**Tests:**

1. **Renders section header** — Verify the text "Scan Preferences" appears in the rendered output.

2. **Renders all three toggle labels** — Verify "Haptic Feedback", "Scan Sound", and "Duplicate ISBN Warning" text elements are present.

3. **Renders all three subtitle descriptions** — Verify "Vibrate on successful scan", "Play sound on successful scan", and "Warn when scanning a previously scanned ISBN" text elements are present.

4. **Toggle switches reflect current settings values** — Mock `useSettings` with `hapticFeedback: false, scanSound: true, duplicateWarning: false`. Verify the corresponding Switch/checkbox checked states match.

5. **Toggling haptic feedback calls setHapticFeedback** — Find the Switch for haptic feedback, simulate a value change, verify `setHapticFeedback` was called with the new value.

6. **Toggling scan sound calls setScanSound** — Find the Switch for scan sound, simulate a value change, verify `setScanSound` was called with the new value.

7. **Toggling duplicate warning calls setDuplicateWarning** — Find the Switch for duplicate warning, simulate a value change, verify `setDuplicateWarning` was called with the new value.

## 6. Implementation Order

1. **Modify `screens/SettingsScreen.tsx`** — Replace the placeholder content with the full settings screen UI: import `useSettings`, add `ScrollView` container, section header, three toggle rows with labels, subtitles, and `Switch` components wired to setters. Add `StyleSheet` styles.

2. **Create `__tests__/screens/SettingsScreen.test.tsx`** — Write tests with mocks, verify rendering and toggle interactions.

3. **Run tests** — Execute `npx jest` to verify all tests pass, including existing ones (no regressions).

4. **Run TypeScript check** — Execute `npx tsc --noEmit` to verify no type errors.

## 7. Verification Commands

```bash
# Run all tests
npx jest --roots '<rootDir>/__tests__' 2>&1

# Run only the new SettingsScreen test file
npx jest __tests__/screens/SettingsScreen.test.tsx 2>&1

# Run existing tests to verify no regressions
npx jest __tests__/contexts/SettingsContext.test.tsx __tests__/App.test.tsx 2>&1

# TypeScript type check
npx tsc --noEmit 2>&1
```

## 8. Design Deviations

**Deviation: Using `ScrollView` instead of plain `View` as the outer container.**

- **What the task spec says:** The spec describes each row as "a `View` containing a text label on the left and a React Native `Switch` component on the right" but does not explicitly specify the outer container type.
- **Why a `ScrollView` is appropriate:** The existing `HistoryScreen` uses a scrollable container. While three toggle rows will not overflow a screen, using `ScrollView` follows the standard settings screen pattern and ensures the screen remains scrollable if additional settings are added in later milestones. This is a minor structural choice with no behavioral impact on the current task.
- **Alternative considered:** A plain `View` with `flex: 1` would also work. Either is acceptable; `ScrollView` is marginally more future-proof without adding complexity.

No other deviations from the task or phase spec are required.