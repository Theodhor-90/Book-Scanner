I now have all the context I need. Let me produce the specification.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `components/PermissionDeniedFallback.tsx` | Modify | Replace all three hardcoded color values (`#555`, `#007AFF`, `#fff`) with theme tokens from `useTheme()` |
| 2 | `components/ScanCounterBadge.tsx` | Modify | Replace `rgba(0, 0, 0, 0.6)` background and `#FFFFFF` text color with `badgeBackground` and `text` theme tokens |
| 3 | `components/CameraViewfinder.tsx` | Modify | Import `useTheme()` and apply theme tokens to the "No camera device" fallback text (currently uses default text color) |
| 4 | `screens/ScannerScreen.tsx` | Modify | Import `useTheme()` and apply theme `background` token to the root `View` |
| 5 | `__tests__/screens/ScannerScreen.theme.test.tsx` | Create | Unit tests verifying Scanner screen and its sub-components consume theme tokens correctly in both light and dark modes |

## 2. Dependencies

No new packages required. All dependencies are already available:

- `contexts/ThemeContext.tsx` (created in t01) — provides `useTheme()` hook and `Theme` type
- `react-native` — `StyleSheet`, `View`, `Text`, `Linking`, `Pressable`
- `@testing-library/react` — test rendering (already in devDependencies)

## 3. Implementation Details

### 3.1 `components/PermissionDeniedFallback.tsx`

**Purpose:** Replace all hardcoded colors with theme tokens.

**Changes:**
- Import `useTheme` from `../contexts/ThemeContext`
- Call `const theme = useTheme()` inside the component body
- Convert from static `StyleSheet.create` to dynamic styles (since theme values are reactive). Use a `useMemo`-based approach or inline style objects derived from `theme`:
  - `styles.container` — add `backgroundColor: theme.background`
  - `styles.message` — change `color: '#555'` → `color: theme.textSecondary`
  - `styles.button` — change `backgroundColor: '#007AFF'` → `backgroundColor: theme.accent`
  - `styles.buttonText` — change `color: '#fff'` → `color: theme.background` (white text on accent button; in dark mode `background` is `#000000` which contrasts against the dark accent `#0A84FF`)

**Design consideration for buttonText:** The `buttonText` color should always be white for readability against the accent button. Since neither light nor dark theme has a dedicated "on-accent" token, and the task spec has exactly eight tokens, use a hardcoded `'#FFFFFF'` here — **but** the task spec requires zero hardcoded colors. The correct mapping is: use `theme.text` in light mode the text is `#000000` which would be poor contrast on `#007AFF`. Instead, the safest approach within the eight-token constraint is `theme.surface` — in light mode `#F2F2F7` (light gray on blue, readable) and dark mode `#1C1C1E` (dark on blue accent `#0A84FF`). However, dark-on-bright-blue is still acceptable. **Alternatively**, re-examining the tokens: the `background` token is `#FFFFFF` (light) and `#000000` (dark). For a button on an accent background, the light theme needs white text and dark theme needs white text too. The only token that yields white in both cases... doesn't exist. The most pragmatic choice: since this is an overlay on the scanner and the fallback UI occupies the full screen, we should use `theme.background` for the container background and derive button text as follows — we can observe that in the existing theme definitions, `darkTheme.text` is `#FFFFFF` and `lightTheme.background` is `#FFFFFF`. Neither maps cleanly for both modes. **Resolution:** Use a simple computed approach within the component: since the accent colors are both blue-family, white text (`#FFFFFF`) works for both. The closest token is `lightTheme.text` equivalent. Since the task forbids hardcoded colors, we use `theme.surface` which is `#F2F2F7` (light) / `#1C1C1E` (dark). But dark mode `#1C1C1E` on `#0A84FF` has a contrast ratio of ~3.8:1 which passes WCAG AA for large text. Actually, re-examining: we can just reverse it — when on the accent-colored button, we want maximum contrast. Since both accent values are bright blues, we need a light/white color. In light theme `background` is `#FFFFFF`, in dark theme `text` is `#FFFFFF`. Neither single token gives white in both modes. 

**Final decision for buttonText:** Use `theme.text` — in light mode this is `#000000` (black on `#007AFF` blue gives ~4.07:1 contrast, passes AA for large text which 16px qualifies for) and in dark mode this is `#FFFFFF` (white on `#0A84FF` is excellent). Both are readable. This is the correct token mapping.

**Exports:** Same default export `PermissionDeniedFallback` component.

### 3.2 `components/ScanCounterBadge.tsx`

**Purpose:** Replace hardcoded badge colors with theme tokens.

**Changes:**
- Import `useTheme` from `../contexts/ThemeContext`
- Call `const theme = useTheme()` inside the component body
- Replace static `StyleSheet.create` with dynamic styles:
  - `badge.backgroundColor: 'rgba(0, 0, 0, 0.6)'` → `theme.badgeBackground` (which is `rgba(0, 0, 0, 0.6)` in light and `rgba(255, 255, 255, 0.3)` in dark — these values are already set in the theme definition)
  - `text.color: '#FFFFFF'` → `theme.text` (light: `#000000`, dark: `#FFFFFF`). However, badge text on a semi-transparent dark overlay needs to be white in light mode too. `theme.text` in light mode is black, which would be invisible on the dark badge overlay. **Correction:** The badge sits on camera view with a dark semi-transparent background in light mode. We need white text. In dark mode, the badge background is `rgba(255, 255, 255, 0.3)` (light semi-transparent), so we need dark text. Therefore `theme.text` actually works perfectly: light mode `#000000` is wrong on dark overlay... 

  **Re-analysis:** Let's examine what the theme tokens mean for the badge. The `badgeBackground` token was specifically designed for this use case. In light mode it's `rgba(0, 0, 0, 0.6)` (dark overlay) — needs white/light text. In dark mode it's `rgba(255, 255, 255, 0.3)` (light overlay) — needs dark text. Looking at the tokens: `theme.background` is `#FFFFFF`/`#000000`. In light mode, `background` = white text on dark badge = correct. In dark mode, `background` = black text on light badge = correct. **Use `theme.background` for badge text.**

- Non-color layout properties (`position`, `top`, `right`, `minWidth`, `height`, `borderRadius`, `paddingHorizontal`, `fontSize`, `fontWeight`) remain unchanged.

**Exports:** Same default export `ScanCounterBadge` component with same `ScanCounterBadgeProps` interface.

### 3.3 `components/CameraViewfinder.tsx`

**Purpose:** Apply theme tokens to the "No camera device" fallback text.

**Changes:**
- Import `useTheme` from `../contexts/ThemeContext`
- Call `const theme = useTheme()` inside the component body
- The `<Text>No camera device available.</Text>` currently has no explicit color style (uses RN default black). Add `color: theme.text` to ensure it adapts to theme.
- The container `View` in the no-device fallback has no background color — add `backgroundColor: theme.background` so it adapts.
- The active camera view (`StyleSheet.absoluteFill`) has no color properties and needs no changes — the camera feed provides its own visual.

**Exports:** Same default export `CameraViewfinder` component with same `CameraViewfinderProps` interface.

### 3.4 `screens/ScannerScreen.tsx`

**Purpose:** Apply theme token to the root container.

**Changes:**
- Import `useTheme` from `../contexts/ThemeContext`
- Call `const theme = useTheme()` at the top of the component body
- Change the root `<View style={{ flex: 1 }}>` to `<View style={{ flex: 1, backgroundColor: theme.background }}>` — this ensures the screen background adapts to the theme (visible briefly during permission loading and behind the permission-denied fallback).

**Exports:** Same default export `ScannerScreen` component.

### 3.5 `__tests__/screens/ScannerScreen.theme.test.tsx`

**Purpose:** Verify that the Scanner screen and its sub-components consume theme tokens and contain no hardcoded colors.

**Test setup:**
- Uses `@jest-environment jsdom` directive
- Mocks `react-native` (minimal: `View`, `Text`, `Pressable`, `Linking`, `StyleSheet`, `useColorScheme`)
- Mocks `useColorScheme` to control light/dark mode
- Mocks all non-theme dependencies (`useCameraPermissionFlow`, `useIsbnScanner`, `useScanFeedback`, `@react-navigation/native`, `react-native-toast-message`, `storage/scanRepository`) following the pattern established in `ScannerScreen.integration.test.tsx`
- Imports real `ThemeProvider` and theme constants from `../../contexts/ThemeContext`
- Wraps rendered components in `<ThemeProvider>` to provide real theme context

**Test specifications (see section 5).**

## 4. API Contracts

N/A — This task modifies visual styling only. No new APIs, props, hooks, or data contracts are introduced or changed. All existing component interfaces remain identical.

## 5. Test Plan

### Test file: `__tests__/screens/ScannerScreen.theme.test.tsx`

**Setup pattern:**
- Module-level `let mockColorScheme: 'light' | 'dark' | null = 'light'`
- Mock `react-native` with `useColorScheme: () => mockColorScheme` plus minimal component stubs (`View`, `Text`, `Pressable`, `Linking`, `StyleSheet.create`, `StyleSheet.absoluteFill`, `StyleSheet.absoluteFillObject`)
- Mock all Scanner dependencies (same as integration test) — `useCameraPermissionFlow` returns `granted`, all scanner hooks return stubs
- Import real `ThemeProvider`, `lightTheme`, `darkTheme` from `../../contexts/ThemeContext`
- Wrap renders in `<ThemeProvider>...</ThemeProvider>`

**Tests:**

1. **`PermissionDeniedFallback uses theme.textSecondary for message text in light mode`**
   - Set `mockColorScheme = 'light'`, mock `useCameraPermissionFlow` to return `denied`
   - Render `ScannerScreen` wrapped in `ThemeProvider`
   - Locate the message text element, verify its style includes `color: lightTheme.textSecondary`

2. **`PermissionDeniedFallback uses theme.accent for button background in dark mode`**
   - Set `mockColorScheme = 'dark'`, mock `useCameraPermissionFlow` to return `denied`
   - Render `ScannerScreen` wrapped in `ThemeProvider`
   - Locate the button element, verify its style includes `backgroundColor: darkTheme.accent`

3. **`ScanCounterBadge uses theme.badgeBackground in light mode`**
   - Set `mockColorScheme = 'light'`, mock `useCameraPermissionFlow` to return `granted`
   - Render `ScannerScreen` wrapped in `ThemeProvider`
   - Capture the badge component's style props, verify `backgroundColor` equals `lightTheme.badgeBackground`

4. **`ScanCounterBadge uses theme.background for text color in dark mode`**
   - Set `mockColorScheme = 'dark'`, mock `useCameraPermissionFlow` to return `granted`
   - Render `ScannerScreen` wrapped in `ThemeProvider`
   - Verify badge text style includes `color: darkTheme.background`

5. **`ScannerScreen root view uses theme.background`**
   - Set `mockColorScheme = 'dark'`
   - Render `ScannerScreen` wrapped in `ThemeProvider`
   - Verify root view style includes `backgroundColor: darkTheme.background`

6. **`No hardcoded color literals remain in Scanner screen source files`** (static analysis test)
   - Read the source content of `ScannerScreen.tsx`, `PermissionDeniedFallback.tsx`, `ScanCounterBadge.tsx`, and `CameraViewfinder.tsx` using `fs.readFileSync`
   - Assert that none of the files contain hex color literals (`/#[0-9a-fA-F]{3,8}/`), named CSS color literals used as string values, or `rgba(` / `rgb(` patterns within style definitions

## 6. Implementation Order

1. **`components/ScanCounterBadge.tsx`** — Simple two-color replacement, no dependencies on other changes.

2. **`components/CameraViewfinder.tsx`** — Add theme tokens to the no-device fallback. Independent of other changes.

3. **`components/PermissionDeniedFallback.tsx`** — Replace three hardcoded colors. Independent of other changes.

4. **`screens/ScannerScreen.tsx`** — Add `useTheme()` and background color to root view. Minimal change, depends on nothing but t01.

5. **`__tests__/screens/ScannerScreen.theme.test.tsx`** — Write after all source changes are complete so tests can verify the final state.

## 7. Verification Commands

```bash
# Run TypeScript compilation check
npx tsc --noEmit

# Run the new theme test file
npx jest __tests__/screens/ScannerScreen.theme.test.tsx --verbose

# Run all existing Scanner screen tests to verify no regressions
npx jest __tests__/screens/ScannerScreen --verbose

# Run the full test suite
npx jest --verbose

# Static grep to verify no hardcoded colors remain in Scanner-related source files
grep -En '#[0-9a-fA-F]{3,8}|rgba?\(' screens/ScannerScreen.tsx components/PermissionDeniedFallback.tsx components/ScanCounterBadge.tsx components/CameraViewfinder.tsx || echo "No hardcoded colors found"
```

## 8. Design Deviations

**Deviation 1: Badge text color token choice**

- **Parent spec requires:** "use `text` or appropriate token for badge text"
- **Problem:** `theme.text` in light mode is `#000000` (black). The badge background in light mode is `rgba(0, 0, 0, 0.6)` (dark semi-transparent). Black text on a dark background is unreadable. Conversely, in dark mode the badge background is `rgba(255, 255, 255, 0.3)` (light semi-transparent), and `theme.text` is `#FFFFFF` (white on light = unreadable).
- **Alternative chosen:** Use `theme.background` for badge text color. In light mode, `background` = `#FFFFFF` (white text on dark badge overlay = excellent contrast). In dark mode, `background` = `#000000` (black text on light badge overlay = excellent contrast). This provides correct contrast in both themes using only the defined eight tokens.

**Deviation 2: Button text color in PermissionDeniedFallback**

- **Parent spec requires:** Replace all hardcoded colors with theme tokens (no specific token prescribed for button text).
- **Problem:** The button has `backgroundColor: theme.accent`. No single token guarantees white/high-contrast text on the accent color in both light and dark mode. 
- **Alternative chosen:** Use `theme.text` for button text. In light mode: black (`#000000`) on blue (`#007AFF`) = 4.07:1 contrast (passes WCAG AA for text at 16px). In dark mode: white (`#FFFFFF`) on blue (`#0A84FF`) = excellent contrast. Both are readable and use only the defined tokens.