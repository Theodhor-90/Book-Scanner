# Task: Apply theme tokens to the History screen

## Objective

Replace all hardcoded color values in the History screen — including list items, timestamps, empty-state message, swipe-to-delete action, and Clear All confirmation dialog — with theme tokens from `useTheme()`.

## Deliverables

1. **History screen theming** — Modify the History screen component to:
   - Import and call `useTheme()` to get the current theme tokens
   - Replace every hardcoded color value in the History screen with the corresponding theme token:
     - Screen/container background → `background`
     - List item backgrounds → `surface`
     - ISBN text → `text`
     - Timestamp text → `textSecondary`
     - Item borders/separators → `border`
     - Empty-state message text → `textSecondary`

2. **Interactive element theming** — Apply tokens to interactive elements:
   - **Swipe-to-delete action** — use `destructive` token for the delete action background or text
   - **Clear All button/action** — use `destructive` token
   - **Clear All confirmation dialog** — themed text, buttons (confirm button uses `destructive`, cancel uses standard token)

## Key Constraints

- No hardcoded color literals may remain in the History screen file(s)
- All color values must come from `useTheme()` tokens
- Do not change any non-color-related behavior — list functionality, deletion, and data persistence must remain unaffected
- FlatList rendering and scroll performance must not be impacted

## Dependencies

- **t01** — `ThemeContext`, `ThemeProvider`, and `useTheme` hook must exist
- Milestone 3 History screen must exist with its current functionality (FlatList, swipe-to-delete, Clear All)

## Verification Criteria

- History screen renders correctly in both light and dark mode
- No hardcoded color values remain in the History screen file(s)
- List items, timestamps, empty state, swipe-to-delete, and Clear All dialog all use theme tokens
- All existing History functionality continues to work (scrolling, deletion, clear all)
- TypeScript compiles without errors