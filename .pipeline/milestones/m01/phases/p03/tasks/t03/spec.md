# Task: Handle camera lifecycle on tab switches

## Objective

Ensure the camera deactivates when the user navigates away from the Scanner tab and reactivates when they return, so the camera does not consume device resources (CPU, battery, GPU) while the user is on the History or Settings tab.

## Deliverables

- Modified Scanner screen component with focus-aware camera lifecycle management
- Camera stops/deactivates when Scanner tab loses focus
- Camera starts/reactivates when Scanner tab regains focus

## Implementation Details

- Use React Navigation's `useIsFocused()` hook from `@react-navigation/native` to detect whether the Scanner tab is currently focused
- Pass the focused state to the `react-native-vision-camera` `<Camera>` component's `isActive` prop: `isActive={isFocused}`
- This is the recommended pattern from react-native-vision-camera documentation for handling camera lifecycle in tab navigators
- Alternative approach: use React Navigation's `useFocusEffect` or listen to `focus`/`blur` events — but `useIsFocused()` + `isActive` is simpler and preferred
- Ensure the camera viewfinder does not flash or show artifacts when reactivating after a tab switch
- The permission denial fallback UI should still display correctly regardless of focus state

## Dependencies

- **t02**: The tab navigator and Scanner screen must be created and functional

## Verification Criteria

1. When navigating from Scanner to History or Settings, the camera stops (device camera indicator turns off on iOS, resources freed)
2. When navigating back to Scanner, the camera reactivates and the viewfinder displays the live feed
3. Rapid tab switching does not cause crashes or render errors
4. Camera permission flow is unaffected by the lifecycle management