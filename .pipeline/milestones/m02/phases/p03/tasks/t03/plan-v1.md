Now I have a complete picture of the codebase. Let me produce the implementation plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `components/ScanCounterBadge.tsx` | **Create** | New presentational component that renders a visually distinct counter badge showing the session scan count |
| `screens/ScannerScreen.tsx` | **Modify** | Add `scanCount` state, increment it in the `handleIsbnScanned` callback, and overlay `ScanCounterBadge` on the camera viewfinder |
| `__tests__/ScanCounterBadge.test.tsx` | **Create** | Tests verifying counter badge rendering and that the counter increments on unique scans but not on duplicates |

## 2. Dependencies

No new packages are required. All dependencies are already installed:

- `react`, `react-native` — for `View`, `Text`, `StyleSheet`, `useState`
- `@testing-library/react` — already in devDependencies for rendering tests
- `jest` / `ts-jest` — already configured

## 3. Implementation Details

### `components/ScanCounterBadge.tsx` (new)

**Purpose:** A simple presentational component that displays a scan count as an overlay badge.

**Props interface:**
```typescript
interface ScanCounterBadgeProps {
  count: number;
}
```

**Exports:** `export default function ScanCounterBadge({ count }: ScanCounterBadgeProps)`

**Key logic:**
- Accepts a `count` number prop
- Renders a `View` positioned absolutely in the top-right corner (using `position: 'absolute'`, `top: 16`, `right: 16`)
- Contains a `Text` element displaying the count value
- Styling:
  - Dark semi-transparent background (`rgba(0, 0, 0, 0.6)`) for contrast against the camera feed
  - White text (`#FFFFFF`)
  - `minWidth: 40`, `height: 40` with `borderRadius: 20` for a circular/pill shape
  - `fontSize: 18`, `fontWeight: 'bold'`, centered text
  - `paddingHorizontal: 8` so larger numbers (e.g., "99") fit without clipping
  - `alignItems: 'center'`, `justifyContent: 'center'`
- Uses `StyleSheet.create` for styles (consistent with existing codebase pattern)
- Always renders (shows "0" when no scans have occurred, per verification criteria item 2)

### `screens/ScannerScreen.tsx` (modify)

**Changes:**
1. Import `useState` from `react` (add to existing destructured import)
2. Import `ScanCounterBadge` from `../components/ScanCounterBadge`
3. Add state: `const [scanCount, setScanCount] = useState(0);`
4. Update `handleIsbnScanned` callback to increment the counter: add `setScanCount(prev => prev + 1)` alongside the existing `triggerFeedback(isbn)` call. Add `setScanCount` to the dependency array is unnecessary since setState functions are stable, but the callback already has `[triggerFeedback]` which remains correct.
5. Render `<ScanCounterBadge count={scanCount} />` inside the `<View style={{ flex: 1 }}>` container, after `<CameraViewfinder ... />` and before `<Toast />`, so it overlays on top of the camera feed (later siblings render on top in React Native).

**Updated `handleIsbnScanned`:**
```typescript
const handleIsbnScanned = useCallback((isbn: string) => {
  triggerFeedback(isbn);
  setScanCount(prev => prev + 1);
}, [triggerFeedback]);
```

**Updated JSX (within the `permissionStatus === 'granted'` block area):**
The `ScanCounterBadge` is rendered as a sibling after `CameraViewfinder` inside the main container, not inside the permission conditional, so it appears overlaid. However, it should only render when the camera is showing, so it goes inside the `permissionStatus === 'granted'` guard:

```tsx
{permissionStatus === 'granted' && (
  <>
    <CameraViewfinder isActive={isFocused} onBarcodeDetected={processBarcode} />
    <ScanCounterBadge count={scanCount} />
  </>
)}
```

This requires importing `Fragment` or using `<>` syntax (already supported by the TypeScript config).

**Counter lifecycle:** The counter is `useState` in `ScannerScreen`. When the component unmounts (app killed), the state is destroyed and resets to 0. The tab navigator keeps `ScannerScreen` mounted during tab switches, so the counter persists naturally — no special logic needed.

### `__tests__/ScanCounterBadge.test.tsx` (new)

**Test environment:** `jsdom` (specified via `@jest-environment` docblock, matching the pattern in `useIsbnScanner.test.ts`)

**Setup:** Uses `@testing-library/react` for rendering, consistent with existing test patterns. Mocks are not needed for the presentational component test.

**Tests:**

1. **Renders count of 0** — Renders `<ScanCounterBadge count={0} />`, asserts the text "0" is present in the rendered output.

2. **Renders the provided count** — Renders `<ScanCounterBadge count={5} />`, asserts the text "5" is present.

3. **Updates when count prop changes** — Renders with `count={1}`, rerenders with `count={2}`, asserts "2" is present.

Note: Testing the full integration (counter increments on scan, doesn't increment on duplicate) is covered by the fact that `ScannerScreen` uses `handleIsbnScanned` which is only called by `useIsbnScanner` for valid, non-duplicate scans. The `useIsbnScanner` deduplication logic is already tested in `__tests__/useIsbnScanner.test.ts`. The badge itself is a pure presentational component — it displays whatever `count` is passed.

## 4. API Contracts

### `ScanCounterBadge` Component

**Input (Props):**
```typescript
interface ScanCounterBadgeProps {
  count: number;  // Non-negative integer representing unique ISBNs scanned this session
}
```

**Output:** React Native `View` element with absolutely-positioned badge overlay.

**Example usage:**
```tsx
<ScanCounterBadge count={3} />
// Renders a circular badge in the top-right corner displaying "3"
```

## 5. Test Plan

**Test file:** `__tests__/ScanCounterBadge.test.tsx`

**Test environment:** jsdom (via `@jest-environment` docblock)

**Test framework:** Jest + `@testing-library/react` (consistent with existing test setup)

**Mock requirements:** None. `ScanCounterBadge` is a pure presentational component using only `View`, `Text`, and `StyleSheet` from `react-native`. React Native primitives work with the existing test setup since `@testing-library/react` is already configured.

Note: The existing test setup uses `@testing-library/react` (not `@testing-library/react-native`). The component uses basic React Native primitives (`View`, `Text`), so we use `react-test-renderer` or the same `@testing-library/react` with `react-native-web` compatibility that the existing `useIsbnScanner.test.ts` tests rely on. Since the existing tests use `renderHook` from `@testing-library/react` in a jsdom environment, and the project has `react-dom` in devDependencies, the simplest approach is to test the component logic by directly testing the `ScannerScreen` integration via `renderHook` patterns, or test the presentational component by importing it and checking its output.

Given the existing setup (no `@testing-library/react-native`), the most robust approach: test the component using `@testing-library/react` which requires `react-dom` (already present). The component uses RN primitives, so we mock `react-native` to provide basic `View`/`Text` as DOM elements.

**Revised test approach:**

```typescript
// Mock react-native View/Text as simple DOM elements
jest.mock('react-native', () => ({
  View: 'div',
  Text: 'span',
  StyleSheet: { create: (s: any) => s },
}));
```

**Tests:**

| # | Test Name | Setup | Assertion |
|---|-----------|-------|-----------|
| 1 | renders count of 0 | `render(<ScanCounterBadge count={0} />)` | `screen.getByText('0')` is in the document |
| 2 | renders the provided count | `render(<ScanCounterBadge count={5} />)` | `screen.getByText('5')` is in the document |
| 3 | updates when count changes | `render` with `count={1}`, `rerender` with `count={2}` | `screen.getByText('2')` is in the document, `screen.queryByText('1')` is null |

## 6. Implementation Order

1. **Create `components/ScanCounterBadge.tsx`** — Build the presentational badge component with styling. This has no dependencies on other changes.

2. **Modify `screens/ScannerScreen.tsx`** — Add `scanCount` state, update `handleIsbnScanned` to increment it, import and render `ScanCounterBadge` in the JSX tree overlaid on the camera viewfinder.

3. **Create `__tests__/ScanCounterBadge.test.tsx`** — Write tests for the badge component rendering behavior.

4. **Run tests** — Verify all existing and new tests pass.

## 7. Verification Commands

```bash
# Run all tests (existing + new) to verify nothing is broken
npx jest

# Run only the new badge test
npx jest __tests__/ScanCounterBadge.test.tsx

# Run lint to verify no code quality issues
npx expo lint

# Verify TypeScript compilation
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation 1: Badge always renders (including count of 0)**

- **Parent spec says:** Verification criteria item 2 states "Badge shows '0' (or is hidden) when no scans have occurred" — leaving the choice open.
- **Choice:** Always show the badge with "0" rather than hiding it. This is simpler (no conditional rendering logic) and provides a consistent visual anchor so the user knows where the counter will appear once scanning begins. The task spec explicitly allows either approach with its "(or is hidden)" wording.

**Deviation 2: React Native mock in tests**

- **Parent spec implies:** Tests should verify badge rendering behavior.
- **Constraint:** The project uses `@testing-library/react` (with `react-dom`) rather than `@testing-library/react-native`. React Native components (`View`, `Text`) cannot render directly in jsdom without mocking.
- **Approach:** Mock `react-native` to map `View`→`div`, `Text`→`span`, `StyleSheet.create`→identity function. This allows the component's rendering logic (displaying the count) to be tested in the existing test environment without adding new dependencies. This follows the principle of not introducing undeclared dependencies.