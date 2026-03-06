# Task: Verify navigation and camera integration

## Objective

Perform end-to-end verification that tab navigation, camera viewfinder rendering, camera lifecycle management, and the permission flow all work correctly together within the tabbed navigation structure.

## Deliverables

- All integration issues identified and fixed
- Confirmation that the full navigation + camera system works as specified
- `npx expo prebuild` succeeds without errors

## Implementation Details

- This is a verification and integration-fix task — the primary goal is to test all the pieces built in t01–t03 working together and fix any issues found
- Test the following scenarios and fix any problems:
  1. **Tab navigation**: Tapping each tab (Scanner, History, Settings) switches screens without errors
  2. **Camera rendering**: The camera viewfinder renders correctly on the Scanner tab, filling the screen
  3. **Camera reactivation**: After navigating away from Scanner and returning, the camera feed resumes correctly
  4. **Permission prompt**: On a fresh install, the camera permission prompt appears with a rationale message when the Scanner tab is first displayed
  5. **Permission denial**: If camera permission is denied, the fallback UI (directing user to device settings) displays correctly on the Scanner tab
  6. **Build verification**: `npx expo prebuild` generates native projects without errors
- Fix any TypeScript type errors, navigation typing issues, or component integration problems discovered during verification
- Ensure all existing Phase 2 exit criteria (camera permission prompt, full-screen viewfinder, denial fallback UI) continue to pass within the new tabbed structure

## Dependencies

- **t01, t02, t03**: All prior tasks in this phase must be complete

## Verification Criteria

1. Bottom tab navigation switches between Scanner, History (placeholder), and Settings (placeholder) without errors
2. The Scanner tab renders the full-screen camera viewfinder from Phase 2
3. History and Settings tabs display placeholder content
4. The camera deactivates when navigating away from Scanner and reactivates when returning
5. Camera permission request flow works correctly within the tabbed navigation
6. `npx expo prebuild` generates native projects without errors
7. No TypeScript compilation errors