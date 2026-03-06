Now I have full context on the project structure, conventions, and what this task requires. The task is straightforward: install `expo-crypto` as a dependency. Let me produce the plan.

## 1. Deliverables

- `package.json` — Updated to include `expo-crypto` in `dependencies` (via `npx expo install expo-crypto`)
- `package-lock.json` — Updated lockfile reflecting the newly installed package

No new source files are created in this task. This is a dependency installation task only.

## 2. Dependencies

- **`expo-crypto`** — The package to install. Provides `randomUUID()` for generating unique scan record identifiers in subsequent tasks.
- **Existing Expo project** — The project is already initialized with Expo SDK 55 (confirmed in `package.json`). `npx expo install` ensures version compatibility with the current SDK.

No other new dependencies required.

## 3. Implementation Details

### Installation

Run `npx expo install expo-crypto` from the project root (`/Users/theodhor/Desktop/Portfolio/Book-Scanner`).

This command:
1. Resolves the version of `expo-crypto` compatible with the project's Expo SDK version (SDK 55)
2. Adds `expo-crypto` to the `dependencies` section of `package.json`
3. Updates `package-lock.json` with the resolved dependency tree
4. Installs the package into `node_modules`

### Why `npx expo install` instead of `npm install`

`npx expo install` pins the package to a version compatible with the project's Expo SDK. Using `npm install` directly could pull an incompatible version, causing build or runtime errors. The project uses `npm` as its package manager (evidenced by `package-lock.json`, not `yarn.lock` or `pnpm-lock.yaml`).

### No native configuration needed

`expo-crypto` is an Expo-maintained package that works via Expo's module system. It does not require additional native configuration, Podfile changes, or Gradle modifications. The existing `npx expo prebuild` flow handles any native linking automatically.

## 4. API Contracts

N/A — This task only installs a dependency. No application code is written or modified.

The installed package will expose the following API (used in subsequent tasks):

```typescript
import * as Crypto from 'expo-crypto';
const id: string = Crypto.randomUUID(); // returns a v4 UUID string
```

## 5. Test Plan

| Test | What it verifies |
|------|-----------------|
| `expo-crypto` appears in `package.json` `dependencies` | Package was added as a project dependency |
| `import * as Crypto from 'expo-crypto'` resolves without error | The package is importable in the project's TypeScript/module environment |
| `npx expo prebuild` completes without errors | No native configuration conflicts were introduced |

These verifications are performed via shell commands (see Section 7), not via a dedicated test file. No new test file is needed for a dependency installation task.

## 6. Implementation Order

1. Run `npx expo install expo-crypto` to install the package
2. Verify `expo-crypto` appears in `package.json` dependencies
3. Verify the import resolves (TypeScript compilation check)
4. Verify `npx expo prebuild` still succeeds

## 7. Verification Commands

```bash
# 1. Install the package
npx expo install expo-crypto

# 2. Verify it appears in package.json
node -e "const pkg = require('./package.json'); if (!pkg.dependencies['expo-crypto']) { process.exit(1); } console.log('expo-crypto:', pkg.dependencies['expo-crypto']);"

# 3. Verify the import resolves (TypeScript check)
npx tsc --noEmit --skipLibCheck 2>&1 | head -20

# 4. Verify prebuild still works
npx expo prebuild --no-install --clean 2>&1 | tail -5
```

## 8. Design Deviations

None.