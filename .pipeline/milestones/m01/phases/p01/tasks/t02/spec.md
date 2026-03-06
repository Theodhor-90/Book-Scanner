# Task: Install and configure expo-dev-client

## Objective

Install `expo-dev-client` as a dependency and verify it is recognized by the Expo build system for custom development builds.

## Context

The Book Scanner app uses `react-native-vision-camera`, which requires native modules not available in Expo Go. Installing `expo-dev-client` enables custom development builds so all subsequent phases can build and test on physical devices. This is being done early (Phase 1) to ensure the foundation supports native module integration from the start.

## Deliverables

- `expo-dev-client` installed and listed in `package.json` dependencies
- The Expo build system recognizes the dev client configuration
- The project remains buildable after the installation

## Files to Create / Modify

- `package.json` — updated with `expo-dev-client` dependency
- `package-lock.json` or `yarn.lock` — updated lock file

## Implementation Details

- Install via `npx expo install expo-dev-client` (preferred over raw npm/yarn to ensure version compatibility)
- Verify the package appears in `package.json` dependencies
- No additional configuration files are needed — `expo-dev-client` works via the Expo plugin system

## Dependencies

- **t01** (Initialize Expo project) — the Expo project must exist before installing additional packages

## Verification Criteria

1. `expo-dev-client` is listed in `package.json` dependencies
2. `npx expo start` still launches successfully (dev server starts without errors)
3. Running `npx expo config` shows the dev client is recognized in the project configuration