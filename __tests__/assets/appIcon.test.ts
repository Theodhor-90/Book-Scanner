import * as fs from 'fs';
import * as path from 'path';

const appJson = require('../../app.json');
const expo = appJson.expo;

describe('App icon and splash configuration', () => {
  it('app.json userInterfaceStyle is "automatic"', () => {
    expect(expo.userInterfaceStyle).toBe('automatic');
  });

  it('app.json splash backgroundColor is accent color', () => {
    expect(expo.splash.backgroundColor).toBe('#007AFF');
  });

  it('app.json android adaptiveIcon backgroundColor is accent color', () => {
    expect(expo.android.adaptiveIcon.backgroundColor).toBe('#007AFF');
  });

  it('app.json icon field points to assets/icon.png', () => {
    expect(expo.icon).toBe('./assets/icon.png');
  });

  it('app.json splash image points to assets/splash-icon.png', () => {
    expect(expo.splash.image).toBe('./assets/splash-icon.png');
  });

  it('all icon and splash assets exist on disk', () => {
    const root = path.resolve(__dirname, '..', '..');
    const assets = [
      'assets/icon.png',
      'assets/splash-icon.png',
      'assets/android-icon-foreground.png',
      'assets/android-icon-background.png',
      'assets/android-icon-monochrome.png',
    ];
    for (const asset of assets) {
      expect(fs.existsSync(path.join(root, asset))).toBe(true);
    }
  });
});
