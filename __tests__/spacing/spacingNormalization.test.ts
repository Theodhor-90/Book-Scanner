import fs from 'fs';
import path from 'path';

function readSource(relativePath: string): string {
  return fs.readFileSync(path.resolve(__dirname, '../../', relativePath), 'utf-8');
}

const ALL_SOURCE_FILES = [
  'screens/SettingsScreen.tsx',
  'screens/HistoryScreen.tsx',
  'screens/ScannerScreen.tsx',
  'components/CameraViewfinder.tsx',
  'components/PermissionDeniedFallback.tsx',
  'components/ScanCounterBadge.tsx',
  'components/SwipeableRow.tsx',
  'navigation/TabNavigator.tsx',
];

describe('Spacing and Typography Normalization', () => {
  const settingsSource = readSource('screens/SettingsScreen.tsx');
  const badgeSource = readSource('components/ScanCounterBadge.tsx');
  const permissionSource = readSource('components/PermissionDeniedFallback.tsx');
  const historySource = readSource('screens/HistoryScreen.tsx');

  test('SettingsScreen.tsx: sectionHeader.fontSize is 14', () => {
    const matches = [...settingsSource.matchAll(/fontSize:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).not.toContain(13);
    expect(matches).toContain(14);
  });

  test('SettingsScreen.tsx: sectionHeader.marginBottom is 16', () => {
    const matches = [...settingsSource.matchAll(/marginBottom:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).toContain(16);
  });

  test('SettingsScreen.tsx: row.paddingVertical is 16', () => {
    const matches = [...settingsSource.matchAll(/paddingVertical:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).toContain(16);
  });

  test('SettingsScreen.tsx: rowTextContainer.marginRight is 16', () => {
    const matches = [...settingsSource.matchAll(/marginRight:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).toContain(16);
  });

  test('SettingsScreen.tsx: rowSubtitle.marginTop values conform to 8px grid', () => {
    const matches = [...settingsSource.matchAll(/marginTop:\s*(\d+)/g)].map(m => Number(m[1]));
    const allowed = [0, 8, 16, 24, 32];
    for (const val of matches) {
      expect(allowed).toContain(val);
    }
  });

  test('ScanCounterBadge.tsx: text.fontSize is 20', () => {
    const matches = [...badgeSource.matchAll(/fontSize:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).toContain(20);
  });

  test('PermissionDeniedFallback.tsx: button.marginTop is 24', () => {
    const matches = [...permissionSource.matchAll(/marginTop:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).toContain(24);
  });

  test('PermissionDeniedFallback.tsx: button.paddingVertical is 16', () => {
    const matches = [...permissionSource.matchAll(/paddingVertical:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(matches).toContain(16);
  });

  test('HistoryScreen.tsx: timestamp.marginTop values conform to 8px grid', () => {
    const matches = [...historySource.matchAll(/marginTop:\s*(\d+)/g)].map(m => Number(m[1]));
    const allowed = [0, 8, 16, 24, 32];
    for (const val of matches) {
      expect(allowed).toContain(val);
    }
  });

  test('All spacing values across the app conform to 8px grid', () => {
    const allowed = [0, 8, 16, 24, 32];
    const spacingRegex = /(margin|padding|gap|rowGap|columnGap|top|right|bottom|left)(Top|Bottom|Left|Right|Horizontal|Vertical)?:\s*(\d+)/g;

    for (const filePath of ALL_SOURCE_FILES) {
      const source = readSource(filePath);
      const matches = [...source.matchAll(spacingRegex)];
      for (const match of matches) {
        const value = Number(match[3]);
        expect(allowed).toContain(value);
      }
    }
  });

  test('All font sizes across the app conform to type scale', () => {
    const allowedSizes = [14, 16, 20, 24];

    for (const filePath of ALL_SOURCE_FILES) {
      const source = readSource(filePath);
      const matches = [...source.matchAll(/fontSize:\s*(\d+)/g)];
      for (const match of matches) {
        const value = Number(match[1]);
        expect(allowedSizes).toContain(value);
      }
    }
  });
});
