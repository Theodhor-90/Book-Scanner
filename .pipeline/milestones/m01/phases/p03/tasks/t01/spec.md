# Task: Install React Navigation dependencies

## Objective

Install all required React Navigation packages and their peer dependencies into the Expo project, and verify the build still succeeds.

## Deliverables

- Install the following packages:
  - `@react-navigation/native`
  - `@react-navigation/bottom-tabs`
  - `react-native-screens`
  - `react-native-safe-area-context`
- Updated `package.json` with all four packages listed as dependencies

## Implementation Details

- Use the project's package manager (check for `yarn.lock`, `pnpm-lock.yaml`, or `package-lock.json`) to install packages
- These are the peer dependencies required by React Navigation in an Expo managed/dev-client workflow
- Do NOT install `react-native-gesture-handler` unless required — the bottom-tabs navigator does not need it
- After installation, run `npx expo prebuild` to verify native project generation still succeeds without errors

## Dependencies

- None (first task in this phase)
- Phase 2 (Camera Integration) must already be complete — the project has an existing Expo + react-native-vision-camera setup

## Verification Criteria

1. `package.json` includes `@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens`, and `react-native-safe-area-context`
2. `npx expo prebuild` completes without errors
3. No existing functionality is broken by the new dependencies