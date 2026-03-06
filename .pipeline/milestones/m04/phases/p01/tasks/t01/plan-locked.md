I now have all the context needed. Here is the task plan:

## 1. Deliverables

- **`contexts/SettingsContext.tsx`** (new file) — React context, provider component, and consumer hook for three boolean user preferences (`hapticFeedback`, `scanSound`, `duplicateWarning`), persisted to AsyncStorage under key `@book-scanner/settings`
- **`__tests__/contexts/SettingsContext.test.tsx`** (new file) — Unit tests verifying default values, persistence, loading from storage, malformed data fallback, and setter behavior

## 2. Dependencies

- `@react-native-async-storage/async-storage` — already installed (v2.2.0)
- `react` — already installed (v19.2.0)
- `@testing-library/react` — already installed as devDependency
- No new dependencies required.

## 3. Implementation Details

### contexts/SettingsContext.tsx

**Exports:**
- `SettingsContext` — the React context object (typed `React.Context<SettingsContextValue | undefined>`)
- `SettingsProvider` — the provider component wrapping children
- `useSettings` — the consumer hook

**Types (internal to file):**

```ts
interface Settings {
  hapticFeedback: boolean;
  scanSound: boolean;
  duplicateWarning: boolean;
}

interface SettingsContextValue extends Settings {
  setHapticFeedback: (value: boolean) => void;
  setScanSound: (value: boolean) => void;
  setDuplicateWarning: (value: boolean) => void;
}
```

**Constants:**
- `STORAGE_KEY = '@book-scanner/settings'` — matches the `@book-scanner/` prefix convention from `storage/scanRepository.ts`
- `DEFAULT_SETTINGS: Settings = { hapticFeedback: true, scanSound: true, duplicateWarning: true }`

**SettingsProvider behavior:**
1. Initializes three `useState` hooks all defaulting to `true`
2. On mount, runs a `useEffect` that calls `AsyncStorage.getItem(STORAGE_KEY)`:
   - If result is `null`, no state update (defaults are already correct)
   - If result is a valid JSON string, parses it. For each key (`hapticFeedback`, `scanSound`, `duplicateWarning`), if the parsed value contains a `boolean` value for that key, updates state; otherwise keeps `true`
   - If `JSON.parse` throws, catches error and logs with `console.error` — defaults remain
3. Renders children immediately with defaults (no loading gate)
4. Three setter functions created via `useCallback`:
   - Each setter updates React state immediately
   - Each setter computes the new full settings object and writes it to AsyncStorage via `AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings))`
   - The setter reads the other two current values from a ref (to avoid stale closures) when constructing the full object to write
   - AsyncStorage write errors are caught and logged via `console.error`
5. Uses a `useRef` to keep the latest settings values synchronized for the setters (updated in a `useEffect` that runs on every settings change)

**useSettings hook:**
- Reads from `SettingsContext` via `useContext`
- Throws an error if called outside of `SettingsProvider` (standard guard pattern)

### __tests__/contexts/SettingsContext.test.tsx

**Test environment:** `@jest-environment jsdom` (required for `renderHook` — matching existing test patterns in `__tests__/scanFeedback.test.ts`)

**Mock setup:**
- Mock `@react-native-async-storage/async-storage` with `getItem: jest.fn()`, `setItem: jest.fn()` (matching pattern from `__tests__/storage/scanRepository.test.ts`)

**Helper:**
- A `wrapper` component that wraps children in `<SettingsProvider>`

**Tests:**
| Test | What it verifies |
|------|-----------------|
| `returns default values when no stored data` | `getItem` returns `null` → all three booleans are `true` |
| `loads stored values on mount` | `getItem` returns `JSON.stringify({hapticFeedback: false, scanSound: false, duplicateWarning: false})` → all three booleans are `false` after async flush |
| `falls back to true for missing keys` | `getItem` returns `JSON.stringify({hapticFeedback: false})` → `hapticFeedback` is `false`, `scanSound` and `duplicateWarning` are `true` |
| `falls back to true for malformed JSON` | `getItem` returns `'not valid json{'` → all three booleans remain `true`, `console.error` called |
| `setHapticFeedback persists to AsyncStorage` | Call `setHapticFeedback(false)` → `setItem` called with key `@book-scanner/settings` and JSON containing `hapticFeedback: false` |
| `setScanSound persists to AsyncStorage` | Call `setScanSound(false)` → `setItem` called with key and JSON containing `scanSound: false` |
| `setDuplicateWarning persists to AsyncStorage` | Call `setDuplicateWarning(false)` → `setItem` called with key and JSON containing `duplicateWarning: false` |
| `throws when used outside SettingsProvider` | Call `useSettings()` without provider wrapper → throws error |

## 4. API Contracts

**Hook API:**

```tsx
const {
  hapticFeedback,      // boolean (default: true)
  scanSound,           // boolean (default: true)
  duplicateWarning,    // boolean (default: true)
  setHapticFeedback,   // (value: boolean) => void
  setScanSound,        // (value: boolean) => void
  setDuplicateWarning, // (value: boolean) => void
} = useSettings();
```

**AsyncStorage shape:**

```json
{
  "hapticFeedback": true,
  "scanSound": false,
  "duplicateWarning": true
}
```

Key: `@book-scanner/settings`

N/A for REST/HTTP.

## 5. Test Plan

**Test setup:**
- Jest environment: `jsdom` (via `@jest-environment jsdom` docblock)
- Mock `@react-native-async-storage/async-storage` at module level with `jest.mock()`
- `beforeEach`: clear all mocks, set `getItem` default to `mockResolvedValue(null)`, spy on `console.error`
- `afterEach`: restore all mocks
- Wrapper: `({ children }) => <SettingsProvider>{children}</SettingsProvider>`
- Use `renderHook` from `@testing-library/react` with the wrapper
- Use `act(async () => {})` to flush async `useEffect` (matching existing pattern in `scanFeedback.test.ts`)

**Per-test specification:**

1. **returns default values when no stored data** — render hook, verify `result.current.hapticFeedback === true`, `.scanSound === true`, `.duplicateWarning === true`
2. **loads stored values on mount** — mock `getItem` to return full JSON with all `false`, render hook, `await act(async () => {})`, verify all three are `false`
3. **falls back to true for missing keys** — mock `getItem` to return `{"hapticFeedback": false}`, render hook, flush, verify `hapticFeedback` is `false` while `scanSound` and `duplicateWarning` are `true`
4. **falls back to true for malformed JSON** — mock `getItem` to return `'not valid json{'`, render hook, flush, verify all three remain `true`, `console.error` was called
5. **setHapticFeedback persists** — render hook, flush, call `act(() => result.current.setHapticFeedback(false))`, verify `setItem` called with `'@book-scanner/settings'` and JSON body containing `hapticFeedback: false`, `scanSound: true`, `duplicateWarning: true`
6. **setScanSound persists** — same pattern, call `setScanSound(false)`, verify JSON body
7. **setDuplicateWarning persists** — same pattern, call `setDuplicateWarning(false)`, verify JSON body
8. **throws outside provider** — render `useSettings` without wrapper, expect error thrown

## 6. Implementation Order

1. `contexts/SettingsContext.tsx` — define types, constants, context, provider, and hook
2. `__tests__/contexts/SettingsContext.test.tsx` — write tests and verify they pass

## 7. Verification Commands

```bash
npx jest __tests__/contexts/SettingsContext.test.tsx
npx tsc --noEmit
```

## 8. Design Deviations

None.