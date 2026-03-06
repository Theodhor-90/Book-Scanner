Now I have a complete understanding of the codebase. Let me produce the task plan.

## 1. Deliverables

- `package.json` — Updated with four new dependencies: `@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`
- `package-lock.json` — Automatically updated by `npm install`

No new source files are created in this task. This task is strictly about installing packages and verifying the build.

## 2. Dependencies

Packages to install:

- `@react-navigation/native` — Core React Navigation library
- `@react-navigation/bottom-tabs` — Bottom tab navigator
- `react-native-screens` — Peer dependency required by React Navigation (native screen containers)
- `react-native-safe-area-context` — Peer dependency required by React Navigation (safe area insets)

The task spec explicitly states: do NOT install `react-native-gesture-handler` — the bottom-tabs navigator does not need it.

The project uses **npm** as its package manager (evidenced by `package-lock.json` in the project root).

## 3. Implementation Details

### package.json

After running `npm install`, the `dependencies` section will gain these four entries (alongside the existing six dependencies):

```json
{
  "dependencies": {
    "@react-navigation/bottom-tabs": "^7.x.x",
    "@react-navigation/native": "^7.x.x",
    "expo": "~55.0.5",
    "expo-dev-client": "~55.0.11",
    "expo-status-bar": "~55.0.4",
    "react": "19.2.0",
    "react-native": "0.83.2",
    "react-native-safe-area-context": "^5.x.x",
    "react-native-screens": "^4.x.x",
    "react-native-vision-camera": "^4.7.3"
  }
}
```

The exact minor/patch versions will be resolved by npm at install time. The major versions should be compatible with React Native 0.83 and Expo SDK 55.

### Installation command

```bash
npm install @react-navigation/native @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
```

This single command installs all four packages and updates both `package.json` and `package-lock.json`.

### Post-install verification

After installation, run `npx expo prebuild --clean` to regenerate native projects and confirm no conflicts with the existing `react-native-vision-camera` config plugin or the `expo-dev-client` setup. The `--clean` flag ensures a fresh prebuild that catches any plugin or dependency conflicts.

## 4. API Contracts

N/A — This task installs packages only; no application code is written or modified.

## 5. Test Plan

| Test | What it verifies |
|------|-----------------|
| Inspect `package.json` dependencies | All four packages (`@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`) are listed |
| Inspect `package.json` for exclusions | `react-native-gesture-handler` is NOT present in dependencies |
| `npx expo prebuild --clean` exits 0 | Native project generation succeeds with the new dependencies alongside existing ones |
| Existing app entry point unchanged | `App.tsx` and `index.ts` are not modified — no existing functionality is broken |

No unit tests are required for this task since no application code is created or modified.

## 6. Implementation Order

1. Run `npm install @react-navigation/native @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context` from the project root
2. Verify `package.json` contains all four new dependencies
3. Verify `react-native-gesture-handler` was NOT installed
4. Run `npx expo prebuild --clean` to regenerate native projects and confirm no errors
5. Verify that existing source files (`App.tsx`, `index.ts`, `components/`, `hooks/`) are unchanged

## 7. Verification Commands

```bash
# Install the packages
npm install @react-navigation/native @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context

# Confirm all four packages appear in package.json
node -e "const p = require('./package.json'); const deps = Object.keys(p.dependencies); ['@react-navigation/native','@react-navigation/bottom-tabs','react-native-screens','react-native-safe-area-context'].forEach(d => { if (!deps.includes(d)) { console.error('MISSING: ' + d); process.exit(1); } }); console.log('All packages present.');"

# Confirm react-native-gesture-handler was NOT installed
node -e "const p = require('./package.json'); if (p.dependencies['react-native-gesture-handler'] || (p.devDependencies && p.devDependencies['react-native-gesture-handler'])) { console.error('react-native-gesture-handler should not be installed'); process.exit(1); } console.log('Confirmed: react-native-gesture-handler not present.');"

# Regenerate native projects to verify compatibility
npx expo prebuild --clean

# Verify TypeScript still compiles (catches type conflicts)
npx tsc --noEmit
```

## 8. Design Deviations

None.