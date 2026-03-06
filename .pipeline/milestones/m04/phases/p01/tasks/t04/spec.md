# Task: Connect scanner feedback to settings

## Objective

Wire the existing scanner feedback system and duplicate warning logic to read from the settings context instead of hardcoded flags, remove dead code, and delete the now-unnecessary `utils/duplicateWarning.ts` stub file.

## Deliverables

- **Modified file**: `hooks/useScanFeedback.ts`
- **Modified file**: `screens/ScannerScreen.tsx`
- **Deleted file**: `utils/duplicateWarning.ts`

## Implementation Details

### Changes to `hooks/useScanFeedback.ts`

1. **Remove the four hardcoded flags** at the top of the file: `hapticEnabled`, `soundEnabled`, `toastEnabled`, and `duplicateWarningEnabled`
2. **Import and call `useSettings()`** to obtain `hapticFeedback` and `scanSound` values
3. **Use a ref pattern for stable callback identity**:
   - Store `hapticFeedback` and `scanSound` in a `useRef` that is updated on every render: `settingsRef.current = { hapticFeedback, scanSound }`
   - Inside the `triggerFeedback` `useCallback`, read from `settingsRef.current` instead of closing over state values directly
   - This keeps the `useCallback` dependency array empty (`[]`) and preserves a stable callback identity so downstream consumers (e.g., `useIsbnScanner`) are not forced to re-memoize or re-register frame processor callbacks on every toggle change
4. **Conditional feedback in `triggerFeedback`**:
   - Skip the haptic pulse when `settingsRef.current.hapticFeedback` is `false`
   - Skip the scan sound when `settingsRef.current.scanSound` is `false`
   - Replace the `if (toastEnabled)` guard with an unconditional call to `Toast.show()` (there is no toast toggle in the settings per the master plan)
5. **Remove `duplicateWarningEnabled` dead code** — duplicate warning logic is handled in `ScannerScreen.tsx`, not in this hook

### Changes to `screens/ScannerScreen.tsx`

1. **Remove the import** of `isDuplicateWarningEnabled` from `utils/duplicateWarning.ts`
2. **Import and call `useSettings()`** to read the `duplicateWarning` value
3. **Replace the duplicate warning logic**: when `duplicateWarning` is `false`, skip the duplicate check entirely and proceed to scan without warning

### Deletion of `utils/duplicateWarning.ts`

- Delete the file entirely — its `isDuplicateWarningEnabled()` stub function is no longer needed since the settings context replaces it

## Dependencies

- **t01** (Create SettingsContext and useSettings hook) — the `useSettings` hook must exist
- **t02** (Wire SettingsProvider into the app root) — the provider must be in the tree
- **t03** (Build the Settings screen UI) — the UI should exist so users can toggle settings (though this task's code changes are technically independent of the UI)

## Verification Criteria

1. Disabling haptic feedback via Settings stops haptic pulses on scan without affecting sound or toast
2. Disabling scan sound via Settings stops the confirmation sound on scan without affecting haptics or toast
3. Disabling duplicate ISBN warning via Settings skips the duplicate check and warning toast on the scanner screen
4. The toast notification on scan fires unconditionally (no toast toggle guard)
5. The `triggerFeedback` callback in `useScanFeedback.ts` maintains a stable identity — empty dependency array via the ref pattern
6. No dead code remains in `useScanFeedback.ts`: all four original hardcoded flags (`hapticEnabled`, `soundEnabled`, `toastEnabled`, `duplicateWarningEnabled`) are removed
7. `utils/duplicateWarning.ts` is deleted from the project
8. `screens/ScannerScreen.tsx` no longer imports from `utils/duplicateWarning.ts`; it reads `duplicateWarning` directly from `useSettings()`
9. All existing scanning and feedback functionality continues to work correctly when all settings are enabled (default state)
10. TypeScript compiles without errors