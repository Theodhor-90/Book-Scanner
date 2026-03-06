Now I have a complete understanding of the current codebase state. Let me produce the implementation plan.

## 1. Deliverables

- **`app.json`** (modify) — Update the existing Expo configuration file to add iOS bundle identifier (`ios.bundleIdentifier`), Android package name (`android.package`), iOS camera permission rationale (`ios.infoPlist.NSCameraUsageDescription`), and Android camera permission (`android.permissions` including `"CAMERA"`).

No new files are created. No additional dependencies are required.

## 2. Dependencies

- **t01** (completed) — The Expo project and `app.json` must exist. ✅ Confirmed present.
- **t02** (completed) — `expo-dev-client` installed. ✅ Confirmed in `package.json`.
- No new packages need to be installed for this task.

## 3. Implementation Details

### `app.json` (modify)

**Purpose:** Configure platform-specific bundle identifiers and camera permission declarations so that `npx expo prebuild` generates native projects with the correct application IDs and permission entries baked in.

**Changes to make:**

1. **Add `ios.bundleIdentifier`** — Set to `"com.bookscanner.app"`. This is added inside the existing `expo.ios` object alongside the existing `supportsTablet` field.

2. **Add `android.package`** — Set to `"com.bookscanner.app"`. This is added inside the existing `expo.android` object alongside the existing `adaptiveIcon` and `predictiveBackGestureEnabled` fields.

3. **Add `ios.infoPlist.NSCameraUsageDescription`** — Set to `"Book Scanner needs camera access to scan ISBN barcodes from books"`. This creates a new `infoPlist` object inside `expo.ios`.

4. **Add `android.permissions`** — Set to `["CAMERA"]`. This is added inside the existing `expo.android` object.

**Resulting `app.json` structure:**

```json
{
  "expo": {
    "name": "book-scanner",
    "slug": "book-scanner",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.bookscanner.app",
      "infoPlist": {
        "NSCameraUsageDescription": "Book Scanner needs camera access to scan ISBN barcodes from books"
      }
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false,
      "package": "com.bookscanner.app",
      "permissions": ["CAMERA"]
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

**Key details:**
- The bundle identifier `com.bookscanner.app` uses reverse domain notation as specified in the task spec.
- The `NSCameraUsageDescription` string is user-facing and clearly explains why camera access is needed, as it will appear in the iOS permission dialog.
- The `android.permissions` array with `"CAMERA"` ensures the `CAMERA` permission is declared in the generated `AndroidManifest.xml`.
- No existing fields are removed or renamed — only new fields are added.

## 4. API Contracts

N/A — This task modifies a static configuration file. There are no runtime APIs, exports, or interfaces.

## 5. Test Plan

This task produces a configuration file change, not runtime code. Verification is performed via Expo CLI commands rather than unit tests.

### Test 1: Valid JSON syntax
- **What:** Confirm `app.json` is valid JSON after modification.
- **How:** `npx expo config` exits with code 0 (it would fail on malformed JSON).

### Test 2: iOS bundle identifier present
- **What:** Confirm `ios.bundleIdentifier` is set to `"com.bookscanner.app"`.
- **How:** Run `npx expo config` and inspect the output for `ios.bundleIdentifier`.

### Test 3: Android package name present
- **What:** Confirm `android.package` is set to `"com.bookscanner.app"`.
- **How:** Run `npx expo config` and inspect the output for `android.package`.

### Test 4: iOS camera permission rationale present
- **What:** Confirm `ios.infoPlist.NSCameraUsageDescription` is set to the expected rationale string.
- **How:** Run `npx expo config` and inspect the output for the `NSCameraUsageDescription` key under `ios.infoPlist`.

### Test 5: Android camera permission present
- **What:** Confirm `android.permissions` includes `"CAMERA"`.
- **How:** Run `npx expo config` and inspect the output for `android.permissions`.

## 6. Implementation Order

1. **Modify `app.json`** — Add all four configuration entries (`ios.bundleIdentifier`, `ios.infoPlist.NSCameraUsageDescription`, `android.package`, `android.permissions`) in a single edit to the existing file.
2. **Verify** — Run `npx expo config` to confirm the configuration is valid and all entries are present.

## 7. Verification Commands

```bash
# Verify the config file is valid and inspect the resolved configuration
npx expo config

# Verify iOS bundle identifier is set
npx expo config | grep -q '"bundleIdentifier": "com.bookscanner.app"' && echo "PASS: iOS bundleIdentifier" || echo "FAIL: iOS bundleIdentifier"

# Verify Android package is set
npx expo config | grep -q '"package": "com.bookscanner.app"' && echo "PASS: Android package" || echo "FAIL: Android package"

# Verify NSCameraUsageDescription is set
npx expo config | grep -q 'NSCameraUsageDescription' && echo "PASS: NSCameraUsageDescription" || echo "FAIL: NSCameraUsageDescription"

# Verify CAMERA permission is declared
npx expo config | grep -q 'CAMERA' && echo "PASS: Android CAMERA permission" || echo "FAIL: Android CAMERA permission"
```

## 8. Design Deviations

None. The task spec explicitly allows using `app.json` as-is (it states "`app.json` or `app.config.ts`"), and the existing codebase uses `app.json`. Modifying the existing `app.json` directly is the simplest correct approach and aligns with the current project structure. No conversion to `app.config.ts` is needed for this task.