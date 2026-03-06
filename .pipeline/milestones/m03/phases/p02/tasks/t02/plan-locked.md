Now I have all the context I need. Let me produce the implementation plan.

## 1. Deliverables

| File | Action | Purpose |
|------|--------|---------|
| `components/SwipeableRow.tsx` | Create | Reusable component using `Animated` + `PanResponder` that wraps a child element, reveals a red delete action on swipe-left, and calls an `onDelete` callback when tapped |
| `screens/HistoryScreen.tsx` | Modify | Wrap each FlatList `renderItem` with `SwipeableRow`, passing `onDelete` to call `deleteScan(id)` and update local state |

## 2. Dependencies

- **No new packages.** The implementation uses only React Native's built-in `Animated` API and `PanResponder`, which are part of `react-native` (already installed at `0.83.2`).
- **Phase 1 (Storage Layer):** `deleteScan(id)` from `storage/scanRepository.ts` — already available.
- **Task t01:** The FlatList-based `HistoryScreen` — already in place at `screens/HistoryScreen.tsx`.

## 3. Implementation Details

### `components/SwipeableRow.tsx` (Create)

**Purpose:** A generic wrapper component that enables swipe-to-delete on any child element.

**Exports:** `default` — the `SwipeableRow` component.

**Props Interface:**
```ts
interface SwipeableRowProps {
  onDelete: () => void;
  children: React.ReactNode;
}
```

**Key Logic:**
1. Create an `Animated.Value` for horizontal translation (`translateX`), initialized to `0`.
2. Create a `PanResponder` via `PanResponder.create()`:
   - `onStartShouldSetPanResponder`: return `false` (don't capture taps).
   - `onMoveShouldSetPanResponder`: return `true` only when horizontal movement exceeds vertical (i.e., `Math.abs(dx) > Math.abs(dy)` and `dx < 0` — left swipe only).
   - `onPanResponderMove`: drive `translateX` via `Animated.event`, clamped so the row can only move left (use `Math.min(0, dx)` by setting `translateX` directly in the move handler rather than using `Animated.event` with `useNativeDriver`).
   - `onPanResponderRelease`: if `dx < -80` (past threshold), snap the row to reveal the delete action (animate `translateX` to `-80` using `Animated.spring`). Otherwise, snap back to `0` using `Animated.spring`.
3. Render structure:
   - Outer `View` with `overflow: 'hidden'` and relative positioning.
   - Behind layer: a `View` positioned absolutely on the right side, `80px` wide, red background (`#ff3b30`), containing a `Text` "Delete" (white, centered). This `View` has a `TouchableOpacity` wrapper (or `Pressable`) — on press calls `onDelete()`.
   - Front layer: an `Animated.View` with `transform: [{ translateX }]` containing `{children}`.
4. `useNativeDriver` is set to `false` since `translateX` drives a layout transform in JS (PanResponder move handler sets value directly).
5. The `PanResponder` is memoized with `useRef` so it's created once.

### `screens/HistoryScreen.tsx` (Modify)

**Changes:**
1. Import `SwipeableRow` from `../components/SwipeableRow`.
2. Import `deleteScan` from `../storage/scanRepository`.
3. Add a `handleDelete` function that accepts a scan `id`, calls `await deleteScan(id)`, and on success filters the `scans` state to remove the deleted record.
4. In `renderItem`, wrap the existing `<View style={styles.item}>...</View>` with `<SwipeableRow onDelete={() => handleDelete(item.id)}>`.

## 4. API Contracts

### `SwipeableRow` Component Props

**Input:**
```ts
{
  onDelete: () => void;  // Called when user taps the revealed delete action
  children: React.ReactNode;  // The list item content to render
}
```

**Example usage:**
```tsx
<SwipeableRow onDelete={() => handleDelete('abc-123')}>
  <View style={styles.item}>
    <Text>9780306406157</Text>
    <Text>Mar 6, 2026 at 12:00 PM</Text>
  </View>
</SwipeableRow>
```

### `deleteScan(id: string)` (existing, consumed)

**Input:** `id: string` — the `ScanRecord.id` to delete.  
**Output:** `Promise<boolean>` — `true` on success, `false` on failure.

## 5. Test Plan

No new test files are required for this task. The task spec lists 5 verification criteria that are gesture/animation-based behaviors (swipe threshold, snap-back, tap-to-delete). The project's test setup uses `ts-jest` with `testEnvironment: 'node'` and `@testing-library/react` (DOM-based, not `@testing-library/react-native`). Testing `PanResponder` gestures and `Animated` transforms requires a React Native testing environment (`@testing-library/react-native` with a React Native mock renderer), which is not available in this project's test stack.

The task spec's verification criteria are functional/behavioral and are best verified via the manual verification commands in Section 7. The phase spec's task 5 ("Write tests for the History screen") is a separate future task (t05), not part of this task's scope.

## 6. Implementation Order

1. **Create `components/SwipeableRow.tsx`** — Build the self-contained swipeable row component with `Animated`, `PanResponder`, and the delete action area. This has no dependency on the History screen and can be developed and reviewed independently.

2. **Modify `screens/HistoryScreen.tsx`** — Import `SwipeableRow` and `deleteScan`, add the `handleDelete` function, and wrap each `renderItem` with the swipeable component.

## 7. Verification Commands

```bash
# 1. TypeScript type-check (no errors expected)
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx tsc --noEmit

# 2. Run existing tests (ensure no regressions)
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx jest

# 3. Lint check
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx expo lint

# 4. Verify no new native dependencies were added
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && cat package.json | grep -c "react-native-gesture-handler"
# Expected output: 0
```

## 8. Design Deviations

**Deviation 1: Clamping swipe direction**

- **Parent spec requires:** "When the user swipes a row to the left past a threshold (e.g., 80px), reveal a red delete action area."
- **Issue:** The `Animated.event` helper with `useNativeDriver: true` cannot be used for `PanResponder` move tracking when we need to clamp values (prevent right-swipe). Using `useNativeDriver: true` with direct value setting in `onPanResponderMove` is not supported.
- **Alternative chosen:** Set `useNativeDriver: false` and update `translateX` directly in `onPanResponderMove` using `translateX.setValue(Math.min(0, gestureState.dx))`. This allows clamping to left-swipe only while keeping the animation smooth. The performance impact is negligible for single-row gestures.

**Deviation 2: Delete action trigger mechanism**

- **Parent spec requires:** "When the delete action is tapped, call `deleteScan(id)`."
- **Issue:** Using `TouchableOpacity` behind an `Animated.View` that is controlled by a `PanResponder` can cause gesture conflicts — the `PanResponder` may intercept taps intended for the delete button. 
- **Alternative chosen:** Use `Pressable` for the delete action area and configure `onStartShouldSetPanResponder` to return `false` so taps fall through to the background delete button when the row is in the swiped-open position. The `onMoveShouldSetPanResponder` only captures when actual horizontal movement is detected (`Math.abs(dx) > Math.abs(dy)` with a minimum movement threshold of ~5px), ensuring taps on the revealed delete area are not intercepted.