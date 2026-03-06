# TypeScript compilation check
npx tsc --noEmit

# Run all tests
npx jest

# Run specific test suites affected by this task
npx jest __tests__/scanFeedback.test.ts
npx jest __tests__/screens/ScannerScreen.duplicate.test.tsx
npx jest __tests__/screens/ScannerScreen.integration.test.tsx
npx jest __tests__/screens/ScannerScreen.duplicateIndicator.test.tsx
npx jest __tests__/screens/ScannerScreen.persist.test.tsx
npx jest __tests__/screens/ScannerScreen.hydration.test.tsx

# Verify deleted file no longer exists
test ! -f utils/duplicateWarning.ts && echo "PASS: file deleted" || echo "FAIL: file still exists"

# Verify no imports of deleted module remain
grep -r "duplicateWarning" --include="*.ts" --include="*.tsx" utils/ && echo "FAIL" || echo "PASS: no references in utils/"
grep -r "utils/duplicateWarning" --include="*.ts" --include="*.tsx" . && echo "FAIL: import still exists" || echo "PASS: no imports of deleted module"
```

## 8. Design Deviations

**Deviation 1: Additional test file modifications not listed in the task spec**

- **What the task spec requires:** The task spec lists three deliverables: modified `hooks/useScanFeedback.ts`, modified `screens/ScannerScreen.tsx`, and deleted `utils/duplicateWarning.ts`. It does not mention test file modifications.
- **Why the spec's scope is insufficient:** After `ScannerScreen.tsx` is changed to call `useSettings()` instead of importing `isDuplicateWarningEnabled()`, every test file that renders `<ScannerScreen />` will fail because `useSettings()` throws when called outside a `SettingsProvider`. Five test files render `ScannerScreen` directly: `duplicate.test.tsx`, `integration.test.tsx`, `duplicateIndicator.test.tsx`, `persist.test.tsx`, and `hydration.test.tsx`. Three of them already mock `utils/duplicateWarning` and must switch to mocking `contexts/SettingsContext`. Two of them (`persist`, `hydration`) don't mock `duplicateWarning` but will now fail without a `useSettings` mock. Additionally, `scanFeedback.test.ts` renders the `useScanFeedback` hook which now calls `useSettings()` internally.
- **Alternative chosen:** Update all six test files to mock `contexts/SettingsContext`, which is the minimum change required to maintain a green test suite after the source changes. No new test cases are added — only mock infrastructure is updated to match the new import graph.