Now I have all the information I need. Let me produce the revised plan.

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `screens/HistoryScreen.tsx` | Modify | Add FlatList windowing props (`getItemLayout`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`) with a fixed item height constant |
| 2 | `screens/ScannerScreen.tsx` | Modify | Add `AppState` listener to track foreground/background state; combine with `useIsFocused()` so camera `isActive` requires both conditions |
| 3 | `__tests__/edgeCases/flatListWindowing.test.ts` | New | Tests verifying HistoryScreen FlatList has the required windowing props and correct fixed item height |
| 4 | `__tests__/edgeCases/cameraBackgrounding.test.tsx` | New | Tests verifying ScannerScreen deactivates camera when app is backgrounded and reactivates on foreground |

## 2. Dependencies

No new packages need to be installed:
- `AppState` is imported from `react-native` (already a dependency)
- `useIsFocused` from `@react-navigation/native` is already used in `ScannerScreen.tsx`
- `useRef`, `useState`, `useEffect` from `react` are already available
- All FlatList props are built into React Native's `FlatList` component

## 3. Implementation Details

### 3.1 `screens/HistoryScreen.tsx`

**Purpose**: Add FlatList performance optimizations for smooth scrolling of very long ISBN lists.

**Changes**:

1. Define an `ITEM_HEIGHT` constant at module scope set to `80`. This is an estimated value based on the current item layout: `padding: 16` (top+bottom = 32px), ISBN text at `fontSize: 16`, `marginTop: 8` (timestamp spacing, as corrected in Task 3), timestamp text at `fontSize: 14`, and `borderBottomWidth: 1`. The actual rendered text heights depend on the platform's default `lineHeight`, which varies across iOS and Android, so the 80px value is a generous estimate that provides breathing room to avoid clipping. It is the nearest 8px-grid-conformant value above the estimated natural content height. This value may need empirical verification on device if items appear to have excessive whitespace or clipping.

2. Add a `getItemLayout` callback:
   ```typescript
   const getItemLayout = useCallback(
     (_data: ArrayLike<ScanRecord> | null | undefined, index: number) => ({
       length: ITEM_HEIGHT,
       offset: ITEM_HEIGHT * index,
       index,
     }),
     []
   );
   ```

3. Add the following props to the `<FlatList>`:
   - `getItemLayout={getItemLayout}`
   - `maxToRenderPerBatch={15}`
   - `windowSize={10}`
   - `removeClippedSubviews={true}`

4. **No changes to item styles.** The `getItemLayout` prop only tells FlatList the item dimensions for scroll offset calculations — it does not require the actual rendered item to be constrained to that height. The existing item styles (`padding: 16`, `borderBottomWidth: 1`) remain untouched, preserving the current visual layout without risk of content clipping.

**Exports**: No new exports. `ITEM_HEIGHT` is module-scoped (not exported, but accessible for testing via source reading).

### 3.2 `screens/ScannerScreen.tsx`

**Purpose**: Prevent camera errors when the app is backgrounded while on the Scanner tab.

**Changes**:

1. Import `AppState` from `react-native` (add to existing `View` import line).
2. Add state tracking for app foreground status:
   ```typescript
   const appStateRef = useRef(AppState.currentState);
   const [isAppInForeground, setIsAppInForeground] = useState(true);
   ```
3. Add a `useEffect` that subscribes to `AppState` changes:
   ```typescript
   useEffect(() => {
     const subscription = AppState.addEventListener('change', (nextAppState) => {
       if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
         setIsAppInForeground(true);
       } else if (nextAppState.match(/inactive|background/)) {
         setIsAppInForeground(false);
       }
       appStateRef.current = nextAppState;
     });
     return () => subscription.remove();
   }, []);
   ```
4. Update the `CameraViewfinder` `isActive` prop from `isActive={isFocused}` to `isActive={isFocused && isAppInForeground}`.

**Exports**: No new exports.

### 3.3 `__tests__/edgeCases/flatListWindowing.test.ts`

**Purpose**: Verify the HistoryScreen FlatList has the required windowing optimizations.

**Approach**: Read the source file and verify the presence of FlatList windowing props and the fixed item height constant, following the pattern established in `__tests__/spacing/spacingNormalization.test.ts` (source-file reading tests).

**Tests**:
1. HistoryScreen defines an `ITEM_HEIGHT` constant with a value that is a positive multiple of 8
2. FlatList source contains `getItemLayout` prop
3. FlatList source contains `maxToRenderPerBatch` with value `15`
4. FlatList source contains `windowSize` with value `10`
5. FlatList source contains `removeClippedSubviews` with value `true`

### 3.4 `__tests__/edgeCases/cameraBackgrounding.test.tsx`

**Purpose**: Verify ScannerScreen deactivates the camera when the app is backgrounded and reactivates it on foreground return.

**Approach**: Use jsdom environment. Mock all dependencies following the pattern in `ScannerScreen.integration.test.tsx`. Capture the `isActive` prop passed to `CameraViewfinder`. Simulate `AppState` changes by capturing the listener callback registered via `AppState.addEventListener`.

**Mock setup — exact `AppState` mock shape**:

The `react-native` mock must provide `AppState` with the following structure:
```typescript
let appStateChangeListener: ((state: string) => void) | null = null;

jest.mock('react-native', () => ({
  View: 'div',
  StyleSheet: { create: (s: any) => s },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn((event: string, callback: (state: string) => void) => {
      appStateChangeListener = callback;
      return { remove: jest.fn() };
    }),
  },
}));
```

Key details:
- `AppState.currentState` is set to `'active'` so that `useRef(AppState.currentState)` initializes correctly to the foreground state.
- `AppState.addEventListener` is a `jest.fn()` that captures the callback so tests can invoke it directly to simulate state transitions.
- The returned object has a `remove` method (matching the real `NativeEventSubscription` shape) so the `useEffect` cleanup works without error.
- The captured `appStateChangeListener` variable is accessible in tests to trigger `AppState` changes.

**Mock setup — ThemeContext mock**:

The ScannerScreen imports `useTheme` from `../../contexts/ThemeContext` (line 10). The existing integration test at `ScannerScreen.integration.test.tsx` omits this mock, but the new test must include it since `useTheme` is called in the component body:
```typescript
jest.mock('../../contexts/ThemeContext', () => ({
  useTheme: () => ({
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#000000',
    textSecondary: '#666666',
    accent: '#007AFF',
    destructive: '#FF3B30',
    border: '#EEEEEE',
    badgeBackground: 'rgba(0, 0, 0, 0.6)',
  }),
}));
```

This returns the light theme values (matching `lightTheme` from `ThemeContext.tsx`) so the component renders without error.

**All other mocks** follow the same pattern as `ScannerScreen.integration.test.tsx`:
- `../../contexts/SettingsContext` — `useSettings` returns default settings object
- `../../storage/scanRepository` — `getAllScans` returns `[]`, `addScan` returns `true`
- `@react-navigation/native` — `useFocusEffect` invokes its callback, `useIsFocused` returns a controllable value (default `true`)
- `../../hooks/useCameraPermissionFlow` — returns `{ permissionStatus: 'granted' }`
- `../../hooks/useScanFeedback` — returns `{ triggerFeedback: jest.fn() }`
- `../../hooks/useIsbnScanner` — returns `{ processBarcode: jest.fn() }`
- `../../components/CameraViewfinder` — captures `isActive` prop for assertions
- `../../components/PermissionDeniedFallback` — renders a div
- `../../components/ScanCounterBadge` — renders a div
- `react-native-toast-message` — renders a div with a mock `show` method

**CameraViewfinder mock** captures the `isActive` prop:
```typescript
let capturedIsActive: boolean | undefined;
jest.mock('../../components/CameraViewfinder', () => {
  const React = require('react');
  return (props: { isActive: boolean }) => {
    capturedIsActive = props.isActive;
    return React.createElement('div');
  };
});
```

**Tests**:

| # | Test Name | What It Verifies |
|---|-----------|------------------|
| 1 | `camera isActive is true when focused and in foreground` | Initial render with `isFocused=true` and `AppState.currentState='active'` passes `isActive={true}` to CameraViewfinder |
| 2 | `camera isActive becomes false when app goes to background` | After invoking `appStateChangeListener('background')`, CameraViewfinder receives `isActive={false}` |
| 3 | `camera isActive becomes true when app returns to foreground` | After invoking `appStateChangeListener('background')` then `appStateChangeListener('active')`, CameraViewfinder receives `isActive={true}` |
| 4 | `camera isActive becomes false when app goes to inactive` | After invoking `appStateChangeListener('inactive')`, CameraViewfinder receives `isActive={false}` |
| 5 | `camera isActive combines isFocused and foreground state` | When `useIsFocused` returns `false` and app is active, CameraViewfinder still receives `isActive={false}` |

## 4. API Contracts

N/A — No new API surfaces are introduced. All changes are internal to existing screen components.

## 5. Test Plan

### Test Setup

Both test files use the project's existing Jest configuration (`jest.config.js`): `ts-jest` preset, `node` environment (default), tests in `__tests__/` root.

### 5.1 `__tests__/edgeCases/flatListWindowing.test.ts`

**Environment**: `node` (default — reads source files from disk, no DOM needed)

**Setup**: Import `fs` and `path` to read `screens/HistoryScreen.tsx` source.

| # | Test Name | What It Verifies |
|---|-----------|------------------|
| 1 | `HistoryScreen defines ITEM_HEIGHT constant` | Source contains `ITEM_HEIGHT = <number>` where the number is a positive multiple of 8 |
| 2 | `FlatList has getItemLayout prop` | Source contains `getItemLayout` |
| 3 | `FlatList has maxToRenderPerBatch set to 15` | Source contains `maxToRenderPerBatch` with value `15` |
| 4 | `FlatList has windowSize set to 10` | Source contains `windowSize` with value `10` |
| 5 | `FlatList has removeClippedSubviews enabled` | Source contains `removeClippedSubviews` with value `true` |

### 5.2 `__tests__/edgeCases/cameraBackgrounding.test.tsx`

**Environment**: `jsdom` (via `@jest-environment jsdom` pragma)

**Setup**: Mock all ScannerScreen dependencies as described in Section 3.4. The `AppState` mock provides `currentState: 'active'` and a mockable `addEventListener` that captures the state-change callback. The `ThemeContext` mock provides `useTheme` returning light theme values. All other mocks follow the pattern from `ScannerScreen.integration.test.tsx`.

| # | Test Name | What It Verifies |
|---|-----------|------------------|
| 1 | `camera isActive is true when focused and in foreground` | Initial render with `isFocused=true` passes `isActive={true}` to CameraViewfinder |
| 2 | `camera isActive becomes false when app goes to background` | After simulating `AppState` change to `'background'`, CameraViewfinder receives `isActive={false}` |
| 3 | `camera isActive becomes true when app returns to foreground` | After simulating `AppState` change from `'background'` to `'active'`, CameraViewfinder receives `isActive={true}` |
| 4 | `camera isActive becomes false when app goes to inactive` | After simulating `AppState` change to `'inactive'`, CameraViewfinder receives `isActive={false}` |
| 5 | `camera isActive combines isFocused and foreground state` | When `isFocused=false` and app is active, CameraViewfinder still receives `isActive={false}` |

## 6. Implementation Order

1. **`screens/HistoryScreen.tsx`** — Add the `ITEM_HEIGHT` constant, `getItemLayout` callback, and the three FlatList windowing props. No changes to item styles. This has no dependencies on other changes.

2. **`screens/ScannerScreen.tsx`** — Add `AppState` import, foreground tracking state/ref, `useEffect` subscription, and update the `isActive` prop. This is independent of the HistoryScreen changes.

3. **`__tests__/edgeCases/flatListWindowing.test.ts`** — Write source-reading tests for the HistoryScreen FlatList windowing props. Depends on step 1.

4. **`__tests__/edgeCases/cameraBackgrounding.test.tsx`** — Write render-based tests for the ScannerScreen AppState behavior with full mock setup including AppState and ThemeContext. Depends on step 2.

5. **Verification** — Run the full test suite to confirm all tests pass and no regressions.

## 7. Verification Commands

```bash
# Run only the new edge case tests
npx jest __tests__/edgeCases/flatListWindowing.test.ts --verbose

npx jest __tests__/edgeCases/cameraBackgrounding.test.tsx --verbose

# Run all existing tests to verify no regressions
npx jest --verbose

# TypeScript type-check
npx tsc --noEmit
```

## 8. Design Deviations

**Deviation 1: Fixed item height set to 80px instead of 64px**

- **What the task spec requires**: "Use a fixed item height of 64px for `getItemLayout`."
- **Why that approach is problematic**: The current item layout consists of `padding: 16` (top+bottom = 32px), ISBN text at `fontSize: 16`, `marginTop: 8` spacing, timestamp text at `fontSize: 14`, and `borderBottomWidth: 1`. The actual rendered text heights depend on each platform's default `lineHeight` for the given font size, which is not a fixed multiplier — iOS and Android use different defaults. Using 64px would risk clipping text content on platforms with larger default line heights.
- **Alternative chosen**: Use `ITEM_HEIGHT = 80` (nearest 8px-grid-conformant value that provides generous headroom above the estimated natural content height). The task spec explicitly allows this: "If the item contents risk clipping at 64px, adjust the fixed height constant accordingly during implementation, but the height must be explicitly fixed." Note: this value is an estimate and may need empirical verification on device. Since `getItemLayout` is only used for FlatList scroll math and the item styles are not constrained to this height (see Section 3.1 step 4), a slight mismatch between the declared height and actual rendered height will only cause minor scroll position imprecision, not visual clipping.

**Deviation 2: No separate `hooks/useAppState.ts` hook file created**

- **What the task spec allows**: "Updated `screens/ScannerScreen.tsx` (or a new `hooks/useAppState.ts` hook) with AppState-driven camera deactivation."
- **Why inline is preferred**: The task spec presents extraction as optional ("or extract into a hook"). The AppState logic is only 10 lines, is only used in one screen, and creating a separate hook file would add scope beyond what is required. Per scope discipline, the simpler inline approach is chosen.