Now I have a complete picture of the current codebase state. Let me produce the implementation plan.

## 1. Deliverables

- **`package.json`** (modify) — Updated with `expo-dev-client` added to `dependencies`.
- **`package-lock.json`** (modify, auto-generated) — Updated lock file reflecting the new dependency. (This is generated automatically by `npx expo install`.)

## 2. Dependencies

- **`expo-dev-client`** — Enables custom development builds with native module support. Must be installed via `npx expo install expo-dev-client` to ensure version compatibility with the current Expo SDK (`~55.0.5`).
- **Prerequisite:** Task t01 must be completed (Expo project initialized). This is satisfied — `package.json` exists with Expo SDK 55.

## 3. Implementation Details

### `package.json`

- **Purpose:** Add `expo-dev-client` as a runtime dependency so the project is configured for custom development builds instead of Expo Go.
- **Change:** A new entry `"expo-dev-client": "~X.Y.Z"` will appear under `dependencies` after running `npx expo install expo-dev-client`. The exact version is determined by `npx expo install` based on SDK compatibility.
- **No other changes:** No new scripts, no config file changes. `expo-dev-client` is auto-linked by the Expo module system and requires no manual plugin configuration in `app.json`.

### No additional configuration files

- `expo-dev-client` works through Expo's autolinking system (`expo-modules-autolinking`). It does not require an entry in `app.json`'s `plugins` array.
- No changes to `App.tsx`, `index.ts`, `tsconfig.json`, or any other source file.

## 4. API Contracts

N/A — This task installs a dependency. There are no new modules, exports, or interfaces introduced by this task.

## 5. Test Plan

### Test 1: Dependency is listed in `package.json`

- **Setup:** Read `package.json` after installation.
- **Assertion:** The `dependencies` object contains an `expo-dev-client` key with a valid semver range.

### Test 2: Dev server starts without errors

- **Setup:** Run `npx expo start` and observe startup output.
- **Assertion:** The dev server starts successfully (exits cleanly or prints the QR code / URL). No crash or missing-module errors.

### Test 3: Expo config recognizes the dev client

- **Setup:** Run `npx expo config --type public`.
- **Assertion:** The command completes without errors, confirming the project configuration is valid with the new dependency installed.

## 6. Implementation Order

1. **Install `expo-dev-client`** — Run `npx expo install expo-dev-client` from the project root. This updates `package.json` and `package-lock.json` in a single step.
2. **Verify `package.json`** — Confirm `expo-dev-client` appears in the `dependencies` section.
3. **Verify dev server** — Run `npx expo start` briefly to confirm the dev server launches without errors, then terminate it.
4. **Verify Expo config** — Run `npx expo config --type public` to confirm the project configuration is valid.

## 7. Verification Commands

```bash
# Step 1: Install the dependency
npx expo install expo-dev-client

# Step 2: Verify it appears in package.json
node -e "const pkg = require('./package.json'); if (!pkg.dependencies['expo-dev-client']) { console.error('FAIL: expo-dev-client not found in dependencies'); process.exit(1); } else { console.log('PASS: expo-dev-client found:', pkg.dependencies['expo-dev-client']); }"

# Step 3: Verify Expo config is valid
npx expo config --type public

# Step 4: Verify dev server starts (timeout after 15 seconds — success if no crash)
timeout 15 npx expo start --no-dev --minify 2>&1 || true
```

## 8. Design Deviations

None.