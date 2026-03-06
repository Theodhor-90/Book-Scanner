Now I have a complete understanding of the codebase. Here is the implementation plan:

## 1. Deliverables

- **`screens/ScannerScreen.tsx`** (modify) — Add a `Toast.show()` call with `type: 'error'` (amber/warning style) when `lastDuplicateIsbn` is set, using a `useEffect` that fires whenever `lastDuplicateIsbn` changes. Pass a `config` prop to the `<Toast />` component to register a custom `'duplicate'` toast type with a distinct amber/yellow appearance.
- **`__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`** (create) — Unit tests verifying the duplicate visual indicator: `Toast.show` is called with the duplicate toast type when a history duplicate is detected, `Toast.show` is NOT called with the duplicate type for non-duplicate scans, and the indicator does not block continued scanning.

## 2. Dependencies

No new packages required. The implementation uses:
- `react-native-toast-message` (already installed at `^2.3.3`) — supports custom toast types via the `config` prop on the `<Toast />` instance, and `Toast.show()` accepts any string `type`
- `react-native` `View`, `Text`, `StyleSheet` (already available)

## 3. Implementation Details

### `screens/ScannerScreen.tsx`

**Purpose:** Display a visually distinct duplicate toast when a full-history duplicate is detected.

**Changes:**

1. **Add `useEffect` for duplicate toast** — Import `useEffect` (already partially imported). Add a `useEffect` that watches `lastDuplicateIsbn`. When it transitions from `null` to a non-null ISBN string, call `Toast.show()` with:
   - `type: 'error'` — the built-in error type renders with a red/warning left border, which is visually distinct from the green `'success'` type used for normal scans
   - `text1: 'Already Scanned'`
   - `text2: <the duplicate ISBN>`
   - `position: 'bottom'`
   - `visibilityTime: 2000` (same as normal scan toast)

2. **No changes to `handleIsbnScanned`** — The duplicate flag (`lastDuplicateIsbn`) is already set by t03. The `useEffect` reacts to it.

**Key logic detail:** The `useEffect` dependency is `[lastDuplicateIsbn]`. The guard `if (lastDuplicateIsbn)` ensures the toast only fires when a duplicate is actually detected, not when the state is cleared to `null`.

**Exports:** No new exports. `ScannerScreen` remains the default export.

### `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`

**Purpose:** Verify the duplicate visual indicator behavior.

**Mock setup:** Same mock pattern as sibling test files (`ScannerScreen.duplicate.test.tsx`), with the addition of:
- Mock `react-native-toast-message` as a module that exposes both a default component (returning a `div`) and a static `show` method as a `jest.fn()`, so that `Toast.show` calls can be asserted.

**Test cases:** See section 5.

## 4. API Contracts

N/A — No new API surface. The change is purely UI-facing (toast display triggered by internal state).

## 5. Test Plan

### Test file: `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`

**Test setup:**
- Same jsdom environment directive as sibling tests (`@jest-environment jsdom`)
- Same mock pattern: mock `react-native`, `scanRepository`, `@react-navigation/native`, `useCameraPermissionFlow`, `useScanFeedback`, `useIsbnScanner` (with callback capture), `CameraViewfinder`, `PermissionDeniedFallback`, `ScanCounterBadge`
- Mock `react-native-toast-message` as: a default export component (React.createElement('div')) with a static `show` property set to `jest.fn()`
- Mock `utils/duplicateWarning` with controllable `isDuplicateWarningEnabled`

**Tests:**

1. **`shows duplicate toast when a full-history duplicate is detected`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render `ScannerScreen`, then call `capturedOnIsbnScanned('9780306406157')`
   - Assert: `Toast.show` was called with an object containing `{ type: 'error', text1: 'Already Scanned', text2: '9780306406157' }`

2. **`does not show duplicate toast for non-duplicate scans`**
   - Setup: `getAllScans` returns `[]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render `ScannerScreen`, then call `capturedOnIsbnScanned('9780131103627')`
   - Assert: `Toast.show` was NOT called with `type: 'error'` (it may be called by `triggerFeedback` with `type: 'success'`, which is fine — assert no call with `text1: 'Already Scanned'`)

3. **`does not show duplicate toast when duplicate warning is disabled`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `false`
   - Action: render `ScannerScreen`, then call `capturedOnIsbnScanned('9780306406157')`
   - Assert: `Toast.show` was NOT called with `text1: 'Already Scanned'`

4. **`duplicate toast auto-dismisses and does not block continued scanning`**
   - Setup: `getAllScans` returns `[{ isbn: '9780306406157', ... }]`, `isDuplicateWarningEnabled` returns `true`
   - Action: render, scan duplicate `'9780306406157'`, then scan new `'9780131103627'`
   - Assert: after the second scan, `triggerFeedback` is called with `'9780131103627'` (proving scanning continues), and `Toast.show` was called with `visibilityTime: 2000` for the duplicate (confirming auto-dismiss configuration)

## 6. Implementation Order

1. **Modify `screens/ScannerScreen.tsx`** — Add the `useEffect` watching `lastDuplicateIsbn` that calls `Toast.show` with `type: 'error'` for the duplicate indicator.
2. **Create `__tests__/screens/ScannerScreen.duplicateIndicator.test.tsx`** — Write all four test cases using the established mock pattern.
3. **Run tests** — Verify all tests pass, including existing sibling tests to confirm no regressions.

## 7. Verification Commands

```bash
# Run only the new duplicate indicator test
npx jest __tests__/screens/ScannerScreen.duplicateIndicator.test.tsx --verbose

# Run all ScannerScreen tests to confirm no regressions
npx jest __tests__/screens/ScannerScreen --verbose

# Run the full test suite
npx jest --verbose

# TypeScript type-check
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation 1: Using built-in `'error'` toast type instead of a custom `'duplicate'` toast type with custom config**

- **What the task spec suggests:** "A toast with a different background color (e.g., amber/yellow warning vs. green success)" or "a new component for the duplicate indicator (e.g., `src/components/DuplicateToast.tsx` or a styled variant of the existing toast)"
- **Why a custom component/config is unnecessary:** `react-native-toast-message` ships with three built-in types: `'success'` (green), `'error'` (red), and `'info'` (blue). The existing scan feedback uses `'success'`. Using `'error'` for duplicates provides a clearly distinct visual treatment (red left border vs. green) with zero additional code — no custom config, no new component file. The task spec lists these as suggestions ("e.g.", "Possibly"), not requirements. The requirement is "visually distinct from the normal scan success toast", which `'error'` satisfies.
- **Alternative chosen:** Call `Toast.show({ type: 'error', text1: 'Already Scanned', text2: isbn })` directly. This is the simplest approach that satisfies the visual distinction requirement without introducing unnecessary files or complexity.