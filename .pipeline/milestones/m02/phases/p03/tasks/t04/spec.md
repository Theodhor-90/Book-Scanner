# Task: Write tests for scan feedback

## Objective

Add comprehensive tests covering scan feedback behavior: session counter logic, feedback function invocation, and toggle constant gating.

## Deliverables

- Test file(s) covering all scan feedback behavior introduced in this phase
- Tests pass when run via the project's test runner

## Files to Create or Modify

- **`__tests__/scanFeedback.test.ts`** — new test file for scan feedback behavior and session counter logic (path may vary based on existing test conventions in the project, e.g., `src/__tests__/` or co-located `__tests__/` directories)

## Implementation Details

Tests must cover the following scenarios:

### Session Counter Tests
- Counter starts at 0 (or equivalent initial state)
- Counter increments by 1 on each unique ISBN scan
- Counter does NOT increment on duplicate scans (same ISBN within cooldown window)
- Counter does NOT increment on cooldown-blocked scans
- Counter tracks unique ISBNs correctly (scanning ISBN A, then B, then A again after cooldown = count of 3 scans)

### Feedback Invocation Tests
- Haptic feedback function (`Haptics.notificationAsync`) is called on each valid, non-duplicate scan
- Sound playback function (`sound.replayAsync`) is called on each valid, non-duplicate scan
- Toast show function (`Toast.show`) is called on each valid, non-duplicate scan with correct parameters (position: 'bottom', visibilityTime: 2000, ISBN in text)
- All three feedback channels fire simultaneously (or at least are all invoked in the same scan callback)

### Toggle Constant Tests
- When `hapticEnabled` is `true`, haptic feedback fires (current behavior)
- When `soundEnabled` is `true`, sound plays (current behavior)
- Verify the constants are set to `true` as hardcoded values (no settings context dependency)

### Mocking Strategy
- Mock `expo-haptics` module to verify `notificationAsync` calls
- Mock `expo-av` Audio module to verify sound loading and playback calls
- Mock `react-native-toast-message` to verify `Toast.show` calls and parameters
- Use the existing test setup/framework in the project (likely Jest with React Native Testing Library)

## Dependencies

- **Tasks t01, t02, t03** must be complete — all feedback logic and counter badge must be implemented before tests can be written against them
- Existing test infrastructure in the project must be functional

## Verification Criteria

1. All tests in the new test file pass when run via the project test runner (e.g., `npx jest` or `npm test`)
2. Tests cover session counter increment/non-increment scenarios
3. Tests verify haptic, sound, and toast are invoked on valid scans
4. Tests verify feedback channels respect their hardcoded toggle constants
5. Mocks are properly set up for `expo-haptics`, `expo-av`, and `react-native-toast-message`
6. No existing tests are broken by the new test file