Good. Now I have the full picture. Let me produce the revised plan.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `screens/SettingsScreen.tsx` | Modify | Correct 4 spacing values and 1 font size to conform to 8px grid and type scale |
| 2 | `components/ScanCounterBadge.tsx` | Modify | Correct `text.fontSize` from 18 to 20 to conform to type scale |
| 3 | `components/PermissionDeniedFallback.tsx` | Modify | Correct `button.marginTop` from 20→24 and `button.paddingVertical` from 12→16 to conform to 8px grid |
| 4 | `screens/HistoryScreen.tsx` | Modify | Correct `timestamp.marginTop` from 4 to 8 to conform to 8px grid |
| 5 | `__tests__/spacing/spacingNormalization.test.ts` | New | Tests verifying all corrected values match targets, plus comprehensive regression tests scanning all source files in `screens/`, `components/`, and `navigation/` |

## 2. Dependencies

No new packages or external dependencies are required. All files to modify already exist in the codebase. Phase 1 (Settings Screen) and Phase 2 (Theming) are already complete — all screens use theme tokens.

## 3. Implementation Details

### 3.1 `screens/SettingsScreen.tsx`

**Purpose**: Normalize five style values that deviate from the 8px spacing grid and type scale.

**Changes** (in the `StyleSheet.create` call at the bottom of the file):

| Style object | Property | Current | Target |
|---|---|---|---|
| `sectionHeader` | `fontSize` | `13` | `14` |
| `sectionHeader` | `marginBottom` | `12` | `16` |
| `row` | `paddingVertical` | `14` | `16` |
| `rowTextContainer` | `marginRight` | `12` | `16` |
| `rowSubtitle` | `marginTop` | `2` | `8` |

No changes to imports, JSX, or component logic. Only numeric values in the stylesheet are updated.

### 3.2 `components/ScanCounterBadge.tsx`

**Purpose**: Normalize one font size value that deviates from the type scale.

**Changes** (in the `StyleSheet.create` call):

| Style object | Property | Current | Target |
|---|---|---|---|
| `text` | `fontSize` | `18` | `20` |

No other changes.

### 3.3 `components/PermissionDeniedFallback.tsx`

**Purpose**: Normalize two spacing values that deviate from the 8px grid.

**Changes** (in the `StyleSheet.create` call):

| Style object | Property | Current | Target |
|---|---|---|---|
| `button` | `marginTop` | `20` | `24` |
| `button` | `paddingVertical` | `12` | `16` |

No other changes.

### 3.4 `screens/HistoryScreen.tsx`

**Purpose**: Normalize one spacing value that deviates from the 8px grid.

**Changes** (in the `StyleSheet.create` call):

| Style object | Property | Current | Target |
|---|---|---|---|
| `timestamp` | `marginTop` | `4` | `8` |

No other changes.

### 3.5 `__tests__/spacing/spacingNormalization.test.ts`

**Purpose**: Verify that all corrected values match the 8px grid and type scale by reading the source files and asserting the numeric values. This follows the same source-reading pattern used by existing tests (e.g., `__tests__/screens/SettingsScreen.theme.test.tsx` line 171–181 which reads source via `fs.readFileSync`).

**Exports**: None (test file).

**Regex strategy**: Use simple global line-level matching exclusively. For each target value, use a regex like `/propertyName:\s*(\d+)/` to find the property and extract its numeric value from the source file content. This approach is safe for the targeted tests (#1–#9) because each property name being tested (`marginBottom`, `paddingVertical`, `marginRight`, `marginTop`, `fontSize`) either appears exactly once in the relevant file, or if it appears multiple times, the test extracts all occurrences and asserts the specific one. For the comprehensive sweep tests (#10–#11), all `fontSize` and spacing property values are extracted globally from each file and checked against the allowed set — this works because we are asserting that *every* occurrence conforms, not targeting a specific style block.

**All source files to scan**: The comprehensive tests (#10 and #11) must scan every `.tsx` file in `screens/`, `components/`, and `navigation/` to fulfill the "across the app" exit criteria and serve as regression guards:
- `screens/SettingsScreen.tsx`
- `screens/HistoryScreen.tsx`
- `screens/ScannerScreen.tsx`
- `components/CameraViewfinder.tsx`
- `components/PermissionDeniedFallback.tsx`
- `components/ScanCounterBadge.tsx`
- `components/SwipeableRow.tsx`
- `navigation/TabNavigator.tsx`

## 4. API Contracts

N/A — this task modifies only stylesheet numeric values and adds a source-level verification test. No API surface is changed.

## 5. Test Plan

### Test file: `__tests__/spacing/spacingNormalization.test.ts`

**Test environment**: Node (default from `jest.config.js` — no jsdom needed since we read files, not render components).

**Setup**: Import `fs` and `path`. Define a helper function `readSource(relativePath: string): string` that reads a source file via `fs.readFileSync(path.resolve(__dirname, '../../', relativePath), 'utf-8')`. Define the list of all source files to scan:

```ts
const ALL_SOURCE_FILES = [
  'screens/SettingsScreen.tsx',
  'screens/HistoryScreen.tsx',
  'screens/ScannerScreen.tsx',
  'components/CameraViewfinder.tsx',
  'components/PermissionDeniedFallback.tsx',
  'components/ScanCounterBadge.tsx',
  'components/SwipeableRow.tsx',
  'navigation/TabNavigator.tsx',
];
```

**Regex approach**: Simple global line-level matching for all tests. Use `/propertyName:\s*(\d+)/g` to extract all numeric values for a given property name from the file content. No balanced-brace block scoping is used.

**Tests**:

1. **`SettingsScreen.tsx: sectionHeader.fontSize is 14`** — Read `screens/SettingsScreen.tsx`, match `fontSize:\s*(\d+)` globally, assert that the value `13` does NOT appear and value `14` DOES appear among the matches.

2. **`SettingsScreen.tsx: sectionHeader.marginBottom is 16`** — Same file, match `marginBottom:\s*(\d+)`, assert value is `16`.

3. **`SettingsScreen.tsx: row.paddingVertical is 16`** — Assert `paddingVertical:\s*(\d+)` yields `16`.

4. **`SettingsScreen.tsx: rowTextContainer.marginRight is 16`** — Assert `marginRight:\s*(\d+)` yields `16`.

5. **`SettingsScreen.tsx: rowSubtitle.marginTop is 8`** — Match `marginTop:\s*(\d+)` globally, assert all extracted values are members of the 8px grid (this property may appear in multiple blocks).

6. **`ScanCounterBadge.tsx: text.fontSize is 20`** — Read `components/ScanCounterBadge.tsx`, assert `fontSize:\s*(\d+)` yields `20`.

7. **`PermissionDeniedFallback.tsx: button.marginTop is 24`** — Read `components/PermissionDeniedFallback.tsx`, assert `marginTop:\s*(\d+)` yields `24`.

8. **`PermissionDeniedFallback.tsx: button.paddingVertical is 16`** — Same file, assert `paddingVertical:\s*(\d+)` yields `16`.

9. **`HistoryScreen.tsx: timestamp.marginTop is 8`** — Read `screens/HistoryScreen.tsx`, match `marginTop:\s*(\d+)` globally, assert all values are members of the 8px grid.

10. **`All spacing values across the app conform to 8px grid`** — For each file in `ALL_SOURCE_FILES`, read the source and extract all numeric values assigned to spacing-related properties: `margin`, `marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginHorizontal`, `marginVertical`, `padding`, `paddingTop`, `paddingBottom`, `paddingLeft`, `paddingRight`, `paddingHorizontal`, `paddingVertical`, `gap`, `rowGap`, `columnGap`, `top`, `right`, `bottom`, `left`. Use the regex `/(margin|padding|gap|rowGap|columnGap|top|right|bottom|left)(Top|Bottom|Left|Right|Horizontal|Vertical)?:\s*(\d+)/g` (tuned to match all spacing property variants). Assert every extracted numeric value is a member of `[0, 8, 16, 24, 32]`. Explicitly exclude `borderRadius`, `width`, `height`, `minWidth`, `minHeight`, `maxWidth`, `maxHeight`, `flex`, `flexGrow`, `flexShrink`, `opacity`, `zIndex`, `elevation`, `fontSize`, `lineHeight`, and `letterSpacing` from the spacing check.

11. **`All font sizes across the app conform to type scale`** — For each file in `ALL_SOURCE_FILES`, read the source and extract all `fontSize` values using `/fontSize:\s*(\d+)/g`. Assert every extracted value is a member of `[14, 16, 20, 24]`.

## 6. Implementation Order

1. **`screens/SettingsScreen.tsx`** — Apply the 5 value corrections (largest number of changes; independent of other files).

2. **`components/ScanCounterBadge.tsx`** — Apply the 1 font size correction.

3. **`components/PermissionDeniedFallback.tsx`** — Apply the 2 spacing corrections.

4. **`screens/HistoryScreen.tsx`** — Apply the 1 spacing correction.

5. **`__tests__/spacing/spacingNormalization.test.ts`** — Write and verify all tests pass against the corrected source files.

Steps 1–4 are independent and can be done in any order (or in parallel). Step 5 must come after steps 1–4 since it reads the corrected files.

## 7. Verification Commands

```bash
# Run only the new spacing normalization tests
npx jest __tests__/spacing/spacingNormalization.test.ts

# Run the existing SettingsScreen tests to confirm no regressions
npx jest __tests__/screens/SettingsScreen.test.tsx

# Run the existing SettingsScreen theme tests to confirm no regressions
npx jest __tests__/screens/SettingsScreen.theme.test.tsx

# Run the existing ScanCounterBadge tests to confirm no regressions
npx jest __tests__/ScanCounterBadge.test.tsx

# Run the existing HistoryScreen tests to confirm no regressions
npx jest __tests__/screens/HistoryScreen.test.tsx

# Run the full test suite to confirm nothing is broken
npx jest
```

## 8. Design Deviations

None.