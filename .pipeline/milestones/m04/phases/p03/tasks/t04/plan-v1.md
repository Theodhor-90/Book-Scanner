Now I have a thorough understanding of the codebase. Let me produce the implementation plan.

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

1. Define a `ITEM_HEIGHT` constant at module scope. Calculate based on current item layout:
   - `padding: 16` (top and bottom = 16 + 16 = 32)
   - ISBN text line: `fontSize: 16` → ~20px rendered height (16 * 1.2 line height)
   - `marginTop: 8` (timestamp spacing, as corrected in Task 3)
   - Timestamp text line: `fontSize: 14` → ~18px rendered height (14 * 1.2 line height)
   - `borderBottomWidth: 1`
   - Total ≈ 32 + 20 + 8 + 18 + 1 = 79px
   - Use `ITEM_HEIGHT = 80` (nearest 8px-grid multiple, providing slight breathing room to prevent clipping)

   However, the task spec says "Use a fixed item height of 64px" — we must verify whether this fits. With `padding: 16` (top+bottom = 32), ISBN 16px font (~20px line), 8px marginTop, timestamp 14px font (~18px line), border 1px = 79px total. 64px would clip content. The task spec acknowledges this: "If the item contents risk clipping at 64px, adjust the fixed height constant accordingly during implementation." We will use 80px.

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

4. Constrain the item style to use a fixed `height` equal to `ITEM_HEIGHT` instead of flexible `padding: 16`. Use `paddingHorizontal: 16` and `paddingVertical: 16` explicitly, and add `height: ITEM_HEIGHT` and `overflow: 'hidden'` to the `item` style.

**Exports**: No new exports. `ITEM_HEIGHT` is module-scoped (not exported, but accessible for testing via source reading).

### 3.2 `screens/ScannerScreen.tsx`

**Purpose**: Prevent camera errors when the app is backgrounded while on the Scanner tab.

**Changes**:

1. Add `useRef` and `useEffect` imports (useRef is already imported; useEffect is already imported).
2. Import `AppState` from `react-native` (add to existing `View` import).
3. Add state tracking for app foreground status:
   ```typescript
   const appStateRef = useRef(AppState.currentState);
   const [isAppInForeground, setIsAppInForeground] = useState(true);
   ```
4. Add an `useEffect` that subscribes to `AppState` changes:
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
5. Update the `CameraViewfinder` `isActive` prop from `isActive={isFocused}` to `isActive={isFocused && isAppInForeground}`.

**Exports**: No new exports.

### 3.3 `__tests__/edgeCases/flatListWindowing.test.ts`

**Purpose**: Verify the HistoryScreen FlatList has the required windowing optimizations.

**Approach**: Read the source file and verify the presence of FlatList windowing props and the fixed item height constant, following the pattern established in `__tests__/spacing/spacingNormalization.test.ts` (source-file reading tests).

**Tests**:
1. HistoryScreen defines an `ITEM_HEIGHT` constant with a value that is a multiple of 8
2. FlatList source contains `getItemLayout` prop
3. FlatList source contains `maxToRenderPerBatch={15}` (or `maxToRenderPerBatch: 15`)
4. FlatList source contains `windowSize={10}` (or `windowSize: 10`)
5. FlatList source contains `removeClippedSubviews={true}` (or `removeClippedSubviews: true`)

### 3.4 `__tests__/edgeCases/cameraBackgrounding.test.tsx`

**Purpose**: Verify ScannerScreen deactivates the camera when the app is backgrounded and reactivates it on foreground return.

**Approach**: Use jsdom environment. Mock all dependencies following the pattern in `__tests__/screens/ScannerScreen.integration.test.tsx`. Capture the `isActive` prop passed to `CameraViewfinder`. Simulate `AppState` changes by capturing the listener callback registered via `AppState.addEventListener`.

**Tests**:
1. Camera `isActive` is `true` when app is in foreground and tab is focused
2. Camera `isActive` becomes `false` when `AppState` transitions to `background`
3. Camera `isActive` becomes `true` again when `AppState` transitions back to `active`
4. Camera `isActive` is `false` when `AppState` is `inactive`
5. Camera `isActive` combines both `isFocused` and foreground state (if tab is not focused, camera stays inactive regardless of AppState)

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

**Setup**: Mock all ScannerScreen dependencies following the pattern in `ScannerScreen.integration.test.tsx`. Specifically:
- Mock `react-native` with `View`, `StyleSheet`, and `AppState` — the `AppState` mock must capture the `addEventListener` callback so tests can trigger state changes
- Mock `@react-navigation/native` with `useIsFocused` returning a controllable value
- Mock `CameraViewfinder` to capture the `isActive` prop
- Mock all other dependencies (hooks, storage, toast) as no-ops

| # | Test Name | What It Verifies |
|---|-----------|------------------|
| 1 | `camera isActive is true when focused and in foreground` | Initial render with `isFocused=true` passes `isActive={true}` to CameraViewfinder |
| 2 | `camera isActive becomes false when app goes to background` | After simulating `AppState` change to `'background'`, CameraViewfinder receives `isActive={false}` |
| 3 | `camera isActive becomes true when app returns to foreground` | After simulating `AppState` change from `'background'` to `'active'`, CameraViewfinder receives `isActive={true}` |
| 4 | `camera isActive becomes false when app goes to inactive` | After simulating `AppState` change to `'inactive'`, CameraViewfinder receives `isActive={false}` |
| 5 | `camera isActive combines isFocused and foreground state` | When `isFocused=false` and app is active, CameraViewfinder still receives `isActive={false}` |

## 6. Implementation Order

1. **`screens/HistoryScreen.tsx`** — Add the `ITEM_HEIGHT` constant, `getItemLayout` callback, constrain item height in styles, and add the three FlatList windowing props. This has no dependencies on other changes.

2. **`screens/ScannerScreen.tsx`** — Add `AppState` import, foreground tracking state/ref, `useEffect` subscription, and update the `isActive` prop. This is independent of the HistoryScreen changes.

3. **`__tests__/edgeCases/flatListWindowing.test.ts`** — Write source-reading tests for the HistoryScreen FlatList windowing props. Depends on step 1.

4. **`__tests__/edgeCases/cameraBackgrounding.test.tsx`** — Write render-based tests for the ScannerScreen AppState behavior. Depends on step 2.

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

**Deviation 1: Fixed item height adjusted from 64px to 80px**

- **What the task spec requires**: "Use a fixed item height of 64px for `getItemLayout`."
- **Why that approach is problematic**: The current item layout consists of `padding: 16` (32px total top+bottom), ISBN text at `fontSize: 16` (~20px rendered), `marginTop: 8` spacing, timestamp text at `fontSize: 14` (~18px rendered), and `borderBottomWidth: 1`. This sums to approximately 79px. A 64px height would clip the text content, making ISBNs and timestamps partially or fully invisible.
- **Alternative chosen**: Use `ITEM_HEIGHT = 80` (nearest 8px-grid-conformant value above the natural content height of ~79px). The task spec explicitly allows this: "If the item contents risk clipping at 64px, adjust the fixed height constant accordingly during implementation, but the height must be explicitly fixed."

**Deviation 2: No separate `hooks/useAppState.ts` hook file created**

- **What the task spec allows**: "Updated `screens/ScannerScreen.tsx` (or a new `hooks/useAppState.ts` hook) with AppState-driven camera deactivation."
- **Why inline is preferred**: The task spec presents extraction as optional ("or extract into a hook"). The AppState logic is only 10 lines, is only used in one screen, and creating a separate hook file would add scope beyond what is required. Per scope discipline, the simpler inline approach is chosen.