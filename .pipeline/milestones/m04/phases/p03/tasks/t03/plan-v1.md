Now I have all the context I need. Let me produce the implementation plan.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `screens/SettingsScreen.tsx` | Modify | Correct 4 spacing values and 1 font size to conform to 8px grid and type scale |
| 2 | `components/ScanCounterBadge.tsx` | Modify | Correct `text.fontSize` from 18 to 20 to conform to type scale |
| 3 | `components/PermissionDeniedFallback.tsx` | Modify | Correct `button.marginTop` from 20→24 and `button.paddingVertical` from 12→16 to conform to 8px grid |
| 4 | `screens/HistoryScreen.tsx` | Modify | Correct `timestamp.marginTop` from 4 to 8 to conform to 8px grid |
| 5 | `__tests__/spacing/spacingNormalization.test.ts` | New | Tests verifying all corrected values match the 8px grid and type scale targets |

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

**Key logic**: For each modified file, read the source with `fs.readFileSync`, then use regex patterns to extract the specific style property values and assert they match the targets. This tests the actual source code values rather than rendered output, since spacing values are not easily observable via DOM rendering with mocked React Native.

## 4. API Contracts

N/A — this task modifies only stylesheet numeric values and adds a source-level verification test. No API surface is changed.

## 5. Test Plan

### Test file: `__tests__/spacing/spacingNormalization.test.ts`

**Test environment**: Node (default from `jest.config.js` — no jsdom needed since we read files, not render components).

**Setup**: Import `fs` and `path`. Define helper to read source file content. Define the expected values as a structured map.

**Tests**:

1. **`SettingsScreen.tsx: sectionHeader.fontSize is 14`** — Read `screens/SettingsScreen.tsx`, parse the `sectionHeader` style block, assert `fontSize: 14`.

2. **`SettingsScreen.tsx: sectionHeader.marginBottom is 16`** — Same file, assert `marginBottom: 16` in `sectionHeader`.

3. **`SettingsScreen.tsx: row.paddingVertical is 16`** — Assert `paddingVertical: 16` in `row`.

4. **`SettingsScreen.tsx: rowTextContainer.marginRight is 16`** — Assert `marginRight: 16` in `rowTextContainer`.

5. **`SettingsScreen.tsx: rowSubtitle.marginTop is 8`** — Assert `marginTop: 8` in `rowSubtitle`.

6. **`ScanCounterBadge.tsx: text.fontSize is 20`** — Read `components/ScanCounterBadge.tsx`, assert `fontSize: 20` in `text`.

7. **`PermissionDeniedFallback.tsx: button.marginTop is 24`** — Read `components/PermissionDeniedFallback.tsx`, assert `marginTop: 24` in `button`.

8. **`PermissionDeniedFallback.tsx: button.paddingVertical is 16`** — Same file, assert `paddingVertical: 16` in `button`.

9. **`HistoryScreen.tsx: timestamp.marginTop is 8`** — Read `screens/HistoryScreen.tsx`, assert `marginTop: 8` in `timestamp`.

10. **`All spacing values conform to 8px grid`** — For each of the 4 source files, extract all numeric values assigned to spacing-related properties (`margin*`, `padding*`, `top`, `right`, `bottom`, `left`, `gap`, `borderRadius` excluded, `width`/`height`/`minWidth` excluded, `flex` excluded). Assert every extracted spacing value is a member of `[0, 8, 16, 24, 32]`.

11. **`All font sizes conform to type scale`** — For each of the 4 source files, extract all `fontSize` values. Assert every value is a member of `[14, 16, 20, 24]`.

**Implementation approach for regex extraction**: For each target, use a regex like `/propertyName:\s*(\d+)/` scoped to the relevant style block. To scope to a block, first extract the named block (e.g., `sectionHeader: {…}`) using a regex that matches balanced braces at the stylesheet level, then search within that block.

A simpler and more robust approach: read the entire source file, use a regex to find lines matching the pattern `propertyName: <number>` and extract the number. Since property names like `marginBottom`, `paddingVertical`, etc. appear exactly once in each file's stylesheet, no block scoping is needed — a simple global match is sufficient.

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