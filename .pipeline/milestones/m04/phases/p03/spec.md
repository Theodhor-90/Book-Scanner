## Phase Goal

Apply final UI polish across the entire app: add Ionicons to the tab bar with distinct active/inactive states, create a solid-color app icon and splash screen, adopt a consistent spacing grid and type scale across all screens, and handle edge cases around long lists, rapid scanning, and app backgrounding.

## Deliverables

- Tab bar icons using Ionicons from `@expo/vector-icons`: `scan-outline`/`scan` for Scanner, `time-outline`/`time` for History, `settings-outline`/`settings` for Settings (outline for inactive, filled for active)
- Solid-color app icon with the letter "B" centered on an accent-colored background, configured via the `icon` field in app.json
- Matching solid-color splash screen configured via the `splash` field in app.json
- 8px spacing grid (8, 16, 24, 32) applied consistently across all three screens
- Type scale applied across all screens: 14px (captions/timestamps), 16px (body), 20px (section headers), 24px (screen titles)
- Edge case handling: very long ISBN lists scroll smoothly via FlatList windowing, rapid scanning does not degrade performance, app backgrounding/foregrounding does not cause camera errors

## Technical Decisions & Constraints

- Install `@expo/vector-icons` for Ionicons (may already be available via Expo)
- App icon and splash screen are solid-color assets configured through Expo's built-in `app.json` asset fields — no complex image generation required
- Spacing grid: multiples of 8px (8, 16, 24, 32)
- Type scale: fixed at 14/16/20/24px
- FlatList windowing properties should be tuned for smooth scrolling with large lists
- Camera must handle `AppState` changes (background/foreground) without errors
- Rapid scanning must not cause performance issues (throttling/debouncing as needed)

## Dependencies

- Phase 2 (Theming) must be complete — all screens must already use theme tokens so polish changes build on themed styles
- Phase 1 (Settings Screen) must be complete — settings UI must exist for spacing/typography updates