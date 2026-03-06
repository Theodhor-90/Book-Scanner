import fs from 'fs';
import path from 'path';

function readSource(relativePath: string): string {
  return fs.readFileSync(path.resolve(__dirname, '../../', relativePath), 'utf-8');
}

describe('FlatList Windowing – HistoryScreen', () => {
  const source = readSource('screens/HistoryScreen.tsx');

  test('HistoryScreen defines ITEM_HEIGHT constant as a positive multiple of 8', () => {
    const match = source.match(/ITEM_HEIGHT\s*=\s*(\d+)/);
    expect(match).not.toBeNull();
    const value = Number(match![1]);
    expect(value).toBeGreaterThan(0);
    expect(value % 8).toBe(0);
  });

  test('FlatList has getItemLayout prop', () => {
    expect(source).toMatch(/getItemLayout/);
  });

  test('FlatList has maxToRenderPerBatch set to 15', () => {
    expect(source).toMatch(/maxToRenderPerBatch=\{15\}/);
  });

  test('FlatList has windowSize set to 10', () => {
    expect(source).toMatch(/windowSize=\{10\}/);
  });

  test('FlatList has removeClippedSubviews enabled', () => {
    expect(source).toMatch(/removeClippedSubviews=\{true\}/);
  });
});
