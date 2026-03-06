# Task 2: App Icon and Splash Screen

## Objective

Create and commit pre-made static PNG files for the app icon and splash screen, update Android adaptive icon assets, and configure `app.json` with the correct icon/splash settings and `userInterfaceStyle` set to `"automatic"`.

## Deliverables

- New `assets/icon.png` — 1024x1024 solid-color app icon with the letter "B" centered on an accent-colored background
- New `assets/splash-icon.png` — matching solid-color splash screen image
- Updated `assets/android-icon-foreground.png` — Android adaptive icon foreground matching the new design
- Updated `assets/android-icon-background.png` — Android adaptive icon background matching the new design
- Updated `assets/android-icon-monochrome.png` — Android adaptive icon monochrome matching the new design
- Updated `app.json` with correct icon/splash configuration and `userInterfaceStyle` set to `"automatic"`

## Implementation Details

- The app icon is a 1024x1024 PNG with the letter "B" centered on an accent-colored background
- The splash screen is a matching solid-color PNG
- These files are static assets created outside runtime (e.g., via a script or graphics tool) — no runtime image generation
- Replace existing `assets/icon.png` and `assets/splash-icon.png` with the new assets
- Update Android adaptive icon assets to match the new design
- Update `app.json`:
  - Set splash `backgroundColor` to the accent color
  - Change `userInterfaceStyle` from `"light"` to `"automatic"` so the system status bar and UI chrome follow the device's light/dark mode setting
- The `userInterfaceStyle` change affects the entire app's system UI chrome (status bar style, navigation bar) — this is intentional since the app already supports both light and dark themes via the Appearance API from Phase 2

## Files to Create or Modify

- `assets/icon.png` (replace)
- `assets/splash-icon.png` (replace)
- `assets/android-icon-foreground.png` (replace)
- `assets/android-icon-background.png` (replace)
- `assets/android-icon-monochrome.png` (replace)
- `app.json` (modify)

## Dependencies

- None within this phase (independent of Task 1)
- Requires Phase 2 (Theming) to be complete — accent color must be defined in the theme system

## Verification Criteria

1. `assets/icon.png` is a 1024x1024 PNG with the letter "B" on an accent-colored background
2. `assets/splash-icon.png` is a matching solid-color splash screen image
3. Android adaptive icon assets are updated and match the new design
4. `app.json` `icon` field points to the correct icon asset
5. `app.json` `splash` configuration references the correct splash asset with accent `backgroundColor`
6. `app.json` `userInterfaceStyle` is set to `"automatic"`
7. Splash screen displays on app launch