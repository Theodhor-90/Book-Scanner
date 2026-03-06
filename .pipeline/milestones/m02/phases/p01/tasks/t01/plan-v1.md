Now I have all the context I need. Let me produce the task plan.

## 1. Deliverables

- **`app.json`** (modify) — Add `enableCodeScanner: true` to the existing `react-native-vision-camera` plugin configuration entry to bundle the MLKit barcode model with the app.
- **`components/CameraViewfinder.tsx`** (modify) — Import and integrate the `useCodeScanner` hook from `react-native-vision-camera` v4, add an optional `onBarcodeDetected` callback prop to the component's props interface, configure the code scanner for EAN-13 and UPC-A barcode formats, and pass the returned `CodeScanner` object to the existing `<Camera>` element.

## 2. Dependencies

- `react-native-vision-camera` v4.7.3 (already installed) — provides the built-in `useCodeScanner` hook and `CodeScanner` type. No additional barcode scanning package is needed.
- No new npm packages to install.
- No new assets required.

## 3. Implementation Details

### `app.json`

**Purpose:** Enable the MLKit barcode model to be bundled with the app binary so code scanning works offline without an on-the-fly model download.

**Change:** Update the `plugins` array entry for `react-native-vision-camera` from:
```json
["react-native-vision-camera", {
  "cameraPermissionText": "Book Scanner needs camera access to scan ISBN barcodes from books"
}]
```
to:
```json
["react-native-vision-camera", {
  "cameraPermissionText": "Book Scanner needs camera access to scan ISBN barcodes from books",
  "enableCodeScanner": true
}]
```

No other changes to `app.json`.

### `components/CameraViewfinder.tsx`

**Purpose:** Add barcode detection to the existing camera viewfinder, surfacing detected barcode values to the parent via a callback prop.

**Props interface update:**
```typescript
interface CameraViewfinderProps {
  isActive: boolean;
  onBarcodeDetected?: (barcodeValue: string) => void;
}
```

**Imports to add:**
```typescript
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
```

**Hook usage inside the component body (before the early return for no device):**
```typescript
const codeScanner = useCodeScanner({
  codeTypes: ['ean-13', 'upc-a'],
  onCodeScanned: (codes) => {
    if (codes.length > 0 && codes[0].value) {
      onBarcodeDetected?.(codes[0].value);
    }
  },
});
```

**Camera element update:** Add `codeScanner={codeScanner}` prop to the existing `<Camera>` element:
```tsx
<Camera device={device} isActive={isActive} codeScanner={codeScanner} style={StyleSheet.absoluteFill} />
```

**Key details:**
- The `onBarcodeDetected` prop is optional — existing usages of `CameraViewfinder` that don't pass it will continue to work (the optional chaining `onBarcodeDetected?.()` handles this).
- The guard `codes.length > 0 && codes[0].value` prevents calling the callback with `undefined` or when no codes are detected.
- `useCodeScanner` is called unconditionally (React hook rules) — it does not start/stop based on props. The `<Camera>` component's `isActive` prop already controls whether the camera feed is running.
- The `codeTypes` array is exactly `['ean-13', 'upc-a']` — no other formats.

**Full updated file:**
```typescript
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { StyleSheet, View, Text } from 'react-native';

interface CameraViewfinderProps {
  isActive: boolean;
  onBarcodeDetected?: (barcodeValue: string) => void;
}

export default function CameraViewfinder({ isActive, onBarcodeDetected }: CameraViewfinderProps) {
  const device = useCameraDevice('back');

  const codeScanner = useCodeScanner({
    codeTypes: ['ean-13', 'upc-a'],
    onCodeScanned: (codes) => {
      if (codes.length > 0 && codes[0].value) {
        onBarcodeDetected?.(codes[0].value);
      }
    },
  });

  if (!device) {
    return (
      <View style={styles.container}>
        <Text>No camera device available.</Text>
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camera device={device} isActive={isActive} codeScanner={codeScanner} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

## 4. API Contracts

**`CameraViewfinder` component prop addition:**

```typescript
interface CameraViewfinderProps {
  isActive: boolean;
  onBarcodeDetected?: (barcodeValue: string) => void;
}
```

- `onBarcodeDetected` is called with the raw barcode string (e.g., `"9780134685991"`) each time the code scanner detects an EAN-13 or UPC-A barcode in the camera frame.
- It may fire repeatedly for the same barcode while it remains in view — deduplication and cooldown are handled in Phase 2, not here.
- If no callback is provided, detected barcodes are silently ignored.

N/A for REST/HTTP.

## 5. Test Plan

This task modifies native-dependent code (`react-native-vision-camera`'s `useCodeScanner` hook and `<Camera>` component) that requires a physical device and the native camera runtime. Automated unit tests cannot meaningfully exercise the code scanner integration because:
- `useCodeScanner` and `<Camera>` require the native VisionCamera module, which is not available in Jest or a test renderer.
- Mocking the hook and camera would only test the mock, not the actual integration.

**Verification is performed manually and via static checks:**

| Check | What it verifies |
|-------|-----------------|
| `npx expo prebuild` succeeds | Config plugin correctly processes `enableCodeScanner: true`; no native build errors |
| TypeScript compilation (`npx tsc --noEmit`) | `useCodeScanner` import is valid, `codeScanner` prop type matches `<Camera>` expectations, `onBarcodeDetected` prop type is correct |
| `app.json` inspection | `enableCodeScanner: true` is present in the `react-native-vision-camera` plugin config entry |
| Code review of `CameraViewfinder.tsx` | `useCodeScanner` is called with `codeTypes: ['ean-13', 'upc-a']`, `onCodeScanned` extracts `codes[0].value` with null guard, `codeScanner` is passed to `<Camera>`, `onBarcodeDetected` prop is optional |
| Physical device test (manual) | Point camera at ISBN barcode → `onBarcodeDetected` fires with the decoded value (verified via Phase task t02 logging) |

## 6. Implementation Order

1. **`app.json`** — Add `enableCodeScanner: true` to the `react-native-vision-camera` plugin config entry
2. **`components/CameraViewfinder.tsx`** — Add `useCodeScanner` import, update props interface with `onBarcodeDetected`, integrate hook, pass `codeScanner` to `<Camera>`

## 7. Verification Commands

```bash
# Verify TypeScript compilation passes with the new code
npx tsc --noEmit

# Verify Expo prebuild succeeds with the updated plugin config
npx expo prebuild --clean

# Verify the enableCodeScanner flag is in the config
grep -A2 "enableCodeScanner" app.json

# Run the linter
npx expo lint
```

## 8. Design Deviations

None. The task spec explicitly requires using the `useCodeScanner` hook from `react-native-vision-camera` v4 (not the deprecated `vision-camera-code-scanner` package), configuring `codeTypes: ['ean-13', 'upc-a']`, adding `enableCodeScanner: true` to `app.json`, and adding the `onBarcodeDetected` optional callback prop. All of these are implemented as specified.