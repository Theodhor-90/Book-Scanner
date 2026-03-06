# Task: Install expo-crypto

## Objective

Install the `expo-crypto` package into the Expo project. This package provides `randomUUID()` which will be used to generate unique identifiers for scan records in subsequent tasks.

## Deliverables

- `expo-crypto` added as a project dependency via `npx expo install expo-crypto`
- The package is importable and functional within the project

## Implementation Details

- Run `npx expo install expo-crypto` from the project root
- This is an Expo-maintained package that provides cryptographically secure UUIDs
- Works across iOS and Android without additional native configuration
- After installation, verify the dependency appears in `package.json`

## Dependencies

- None within this phase — this is the first task
- Requires Milestone 1 (Foundation) to be complete: Expo project with dev client builds must exist

## Verification Criteria

1. `expo-crypto` appears in `package.json` dependencies
2. `import * as Crypto from 'expo-crypto'` resolves without errors
3. `npx expo prebuild` still completes without errors (no native config conflicts)