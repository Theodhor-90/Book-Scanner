I now have all the context needed. Here is the complete implementation plan:

## 1. Deliverables

| # | File | Action | Purpose |
|---|------|--------|---------|
| 1 | `assets/icon.png` | Replace | 1024x1024 solid-color PNG with letter "B" centered on accent-colored (#007AFF) background |
| 2 | `assets/splash-icon.png` | Replace | Matching solid-color splash image with letter "B" on accent-colored background |
| 3 | `assets/android-icon-foreground.png` | Replace | 512x512 Android adaptive icon foreground — letter "B" on transparent background |
| 4 | `assets/android-icon-background.png` | Replace | 512x512 solid accent-colored (#007AFF) background for Android adaptive icon |
| 5 | `assets/android-icon-monochrome.png` | Replace | 432x432 monochrome (white "B" on transparent) for Android adaptive icon |
| 6 | `app.json` | Modify | Set splash `backgroundColor` to `#007AFF`, change `userInterfaceStyle` from `"light"` to `"automatic"`, update adaptive icon `backgroundColor` to `#007AFF` |
| 7 | `__tests__/assets/appIcon.test.ts` | New | Tests verifying all asset files exist with correct dimensions and `app.json` has correct configuration |

## 2. Dependencies

- **Python 3 (stdlib only)** — available at `/Library/Frameworks/Python.framework/Versions/3.10/bin/python3`. Used to generate PNG files programmatically using only `struct` and `zlib` (no external packages). This is a build-time/dev-time tool only; no runtime dependency is added.
- **`/usr/bin/sips`** — macOS built-in image utility, used to verify generated PNG dimensions in tests/verification.
- **No new npm packages** — no additions to `package.json`.

## 3. Implementation Details

### 3.1 PNG Generation Strategy

Since no image editing libraries (ImageMagick, Pillow, node-canvas) are installed, all PNG files will be generated using a Python 3 script that creates minimal valid PNG files using only the standard library (`struct`, `zlib`). The script will:

1. Create raw pixel data (RGBA) for each image
2. Draw a filled rectangle for the background color
3. Render the letter "B" using a hardcoded bitmap font (at appropriate scale for each resolution)
4. Encode as valid PNG with IHDR, IDAT, IEND chunks

The accent color is `#007AFF` (from `lightTheme.accent` in `contexts/ThemeContext.tsx`). The letter "B" will be white (`#FFFFFF`).

### 3.2 `assets/icon.png` (Replace)

- **Dimensions**: 1024x1024
- **Content**: Solid `#007AFF` background, white letter "B" centered, occupying roughly 60% of the image height
- **Format**: PNG, 8-bit RGBA

### 3.3 `assets/splash-icon.png` (Replace)

- **Dimensions**: 1024x1024
- **Content**: Solid `#007AFF` background, white letter "B" centered, same design as icon
- **Format**: PNG, 8-bit RGBA

### 3.4 `assets/android-icon-foreground.png` (Replace)

- **Dimensions**: 512x512
- **Content**: Transparent background, white letter "B" centered within the safe zone (inner 66% — 338x338 area centered at 256,256)
- **Format**: PNG, 8-bit RGBA

### 3.5 `assets/android-icon-background.png` (Replace)

- **Dimensions**: 512x512
- **Content**: Solid `#007AFF` fill, no text
- **Format**: PNG, 8-bit RGBA

### 3.6 `assets/android-icon-monochrome.png` (Replace)

- **Dimensions**: 432x432
- **Content**: Transparent background, white letter "B" centered (used by Android Material You theming, which applies its own tinting)
- **Format**: PNG, 8-bit RGBA

### 3.7 `app.json` (Modify)

Three changes to the existing `app.json`:

1. Change `"userInterfaceStyle": "light"` → `"userInterfaceStyle": "automatic"`
2. Change `splash.backgroundColor` from `"#ffffff"` → `"#007AFF"`
3. Change `android.adaptiveIcon.backgroundColor` from `"#E6F4FE"` → `"#007AFF"`

The `icon`, `splash.image`, `android.adaptiveIcon.foregroundImage`, `android.adaptiveIcon.backgroundImage`, and `android.adaptiveIcon.monochromeImage` fields already point to the correct file paths — no path changes needed.

### 3.8 `__tests__/assets/appIcon.test.ts` (New)

A test file that verifies:
- `app.json` has `userInterfaceStyle` set to `"automatic"`
- `app.json` splash `backgroundColor` is `"#007AFF"`
- `app.json` android adaptive icon `backgroundColor` is `"#007AFF"`
- `app.json` `icon` field points to `"./assets/icon.png"`
- `app.json` `splash.image` field points to `"./assets/splash-icon.png"`
- All asset files referenced in `app.json` exist on disk

This test reads `app.json` via `require` (or `fs.readFileSync`) and uses `fs.existsSync` to verify file existence. It runs in the `node` test environment (matching `jest.config.js`).

## 4. API Contracts

N/A — this task produces static assets and configuration changes only. No runtime API surface is introduced.

## 5. Test Plan

### Test Setup

- Test environment: `node` (default from `jest.config.js`)
- No mocks needed — tests read static files from disk
- Test file: `__tests__/assets/appIcon.test.ts`

### Test Specifications

| # | Test Name | What It Verifies |
|---|-----------|------------------|
| 1 | `app.json userInterfaceStyle is "automatic"` | Reads `app.json`, asserts `expo.userInterfaceStyle === "automatic"` |
| 2 | `app.json splash backgroundColor is accent color` | Reads `app.json`, asserts `expo.splash.backgroundColor === "#007AFF"` |
| 3 | `app.json android adaptiveIcon backgroundColor is accent color` | Reads `app.json`, asserts `expo.android.adaptiveIcon.backgroundColor === "#007AFF"` |
| 4 | `app.json icon field points to assets/icon.png` | Asserts `expo.icon === "./assets/icon.png"` |
| 5 | `app.json splash image points to assets/splash-icon.png` | Asserts `expo.splash.image === "./assets/splash-icon.png"` |
| 6 | `all icon and splash assets exist on disk` | Uses `fs.existsSync` with `path.resolve` to check: `assets/icon.png`, `assets/splash-icon.png`, `assets/android-icon-foreground.png`, `assets/android-icon-background.png`, `assets/android-icon-monochrome.png` |

## 6. Implementation Order

1. **Write the Python PNG generation script** (`/tmp/generate_icons.py`) — a temporary script that generates all 5 PNG files. This uses only Python stdlib (`struct`, `zlib`) to create valid PNGs with the accent color background and white "B" letter bitmap.

2. **Run the script** to generate all 5 PNG files, outputting them directly to `assets/`:
   - `assets/icon.png` (1024x1024)
   - `assets/splash-icon.png` (1024x1024)
   - `assets/android-icon-foreground.png` (512x512)
   - `assets/android-icon-background.png` (512x512)
   - `assets/android-icon-monochrome.png` (432x432)

3. **Verify generated assets** using `sips` to confirm correct dimensions.

4. **Modify `app.json`** — apply the three configuration changes (userInterfaceStyle, splash backgroundColor, adaptive icon backgroundColor).

5. **Write test file** `__tests__/assets/appIcon.test.ts` with all 6 test cases.

6. **Run tests** to confirm everything passes.

## 7. Verification Commands

```bash
# Verify PNG dimensions of all generated assets
sips -g pixelWidth -g pixelHeight /Users/theodhor/Desktop/Portfolio/Book-Scanner/assets/icon.png
sips -g pixelWidth -g pixelHeight /Users/theodhor/Desktop/Portfolio/Book-Scanner/assets/splash-icon.png
sips -g pixelWidth -g pixelHeight /Users/theodhor/Desktop/Portfolio/Book-Scanner/assets/android-icon-foreground.png
sips -g pixelWidth -g pixelHeight /Users/theodhor/Desktop/Portfolio/Book-Scanner/assets/android-icon-background.png
sips -g pixelWidth -g pixelHeight /Users/theodhor/Desktop/Portfolio/Book-Scanner/assets/android-icon-monochrome.png

# Verify app.json changes
node -e "const a = require('./app.json'); console.log('userInterfaceStyle:', a.expo.userInterfaceStyle); console.log('splash bg:', a.expo.splash.backgroundColor); console.log('adaptive bg:', a.expo.android.adaptiveIcon.backgroundColor);"

# Run the test suite
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx jest __tests__/assets/appIcon.test.ts --verbose

# Run full test suite to ensure no regressions
cd /Users/theodhor/Desktop/Portfolio/Book-Scanner && npx jest --verbose
```

## 8. Design Deviations

**Deviation 1: Adaptive icon `backgroundColor` update**

- **Parent spec requires**: Update `assets/android-icon-background.png` to match the new design
- **Rationale for deviation**: The existing `app.json` specifies both a `backgroundImage` and a `backgroundColor` for the Android adaptive icon. Since the new background is a solid accent color (`#007AFF`), the `backgroundColor` field in `app.json` (currently `"#E6F4FE"`) should also be updated to `"#007AFF"` for consistency — if the background image fails to load, the fallback background color should match. The task spec does not explicitly mention this field, but it is a necessary consistency fix when replacing the background image with a solid color.

**Deviation 2: PNG generation approach**

- **Parent spec states**: "These files are created outside the pipeline (e.g., in a graphics editor or via a simple script)"
- **Approach chosen**: A Python script using only stdlib modules (`struct`, `zlib`) generates the PNGs programmatically. This is consistent with the spec's allowance for "a simple script" and avoids requiring any external tool installation. The script is temporary (created in `/tmp/`) and not committed to the repository.