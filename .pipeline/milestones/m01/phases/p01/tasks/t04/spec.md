# Task: Set up ESLint

## Objective

Install ESLint with an appropriate Expo/React Native configuration preset. Verify linting runs without errors on the generated project files.

## Context

Standard Expo/React Native ESLint rules are sufficient for this project. No custom rule sets are required beyond what the Expo ecosystem provides. ESLint ensures code quality and consistency across all future phases and milestones.

## Deliverables

- ESLint installed as a dev dependency
- ESLint configuration file created with Expo/React Native preset
- Linting passes on all existing project source files without errors

## Files to Create / Modify

- `package.json` — updated with ESLint and related dev dependencies
- `.eslintrc.js` or `eslint.config.js` — ESLint configuration file with Expo/React Native rules
- Optionally `.eslintignore` — to exclude generated directories like `ios/`, `android/`, `node_modules/`

## Implementation Details

- Use `expo lint` setup or install `eslint` and `eslint-config-expo` (or the recommended Expo ESLint config)
- Configure to lint `.ts` and `.tsx` files
- Exclude generated/native directories from linting (`ios/`, `android/`, `node_modules/`)
- Fix any linting errors in template-generated files if necessary

## Dependencies

- **t01** (Initialize Expo project) — source files must exist to lint

## Verification Criteria

1. `eslint` (or equivalent) is listed in `package.json` devDependencies
2. An ESLint configuration file exists in the project root
3. Running the lint command (e.g., `npx eslint . --ext .ts,.tsx` or `npx expo lint`) exits with code 0 (no errors)
4. The ESLint config extends an Expo or React Native preset