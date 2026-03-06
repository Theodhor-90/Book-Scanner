import { isValidIsbn13, isValidIsbn10, normalizeToIsbn13, SCAN_COOLDOWN_MS } from '../utils/isbn';

describe('isValidIsbn13', () => {
  it('returns true for a valid ISBN-13', () => {
    expect(isValidIsbn13('9780306406157')).toBe(true);
  });

  it('returns false for an ISBN-13 with bad checksum', () => {
    expect(isValidIsbn13('9780306406158')).toBe(false);
  });

  it('returns false for wrong length', () => {
    expect(isValidIsbn13('978030640615')).toBe(false);
    expect(isValidIsbn13('97803064061570')).toBe(false);
  });

  it('returns false for non-digit characters', () => {
    expect(isValidIsbn13('978030640615X')).toBe(false);
  });

  it('rejects a non-ISBN EAN-13 barcode', () => {
    expect(isValidIsbn13('4006381333932')).toBe(false);
  });
});

describe('isValidIsbn10', () => {
  it('returns true for a valid ISBN-10', () => {
    expect(isValidIsbn10('0306406152')).toBe(true);
  });

  it('returns false for an ISBN-10 with bad checksum', () => {
    expect(isValidIsbn10('0306406153')).toBe(false);
  });

  it('handles X check digit correctly', () => {
    expect(isValidIsbn10('080442957X')).toBe(true);
  });

  it('returns false for wrong length', () => {
    expect(isValidIsbn10('030640615')).toBe(false);
    expect(isValidIsbn10('03064061522')).toBe(false);
  });

  it('returns false for non-digit characters in first 9 positions', () => {
    expect(isValidIsbn10('03064A6152')).toBe(false);
  });
});

describe('normalizeToIsbn13', () => {
  it('converts a valid ISBN-10 to the correct ISBN-13', () => {
    expect(normalizeToIsbn13('0306406152')).toBe('9780306406157');
  });

  it('converts an ISBN-10 with X check digit to correct ISBN-13', () => {
    expect(normalizeToIsbn13('080442957X')).toBe('9780804429573');
  });
});

describe('SCAN_COOLDOWN_MS', () => {
  it('equals 3000', () => {
    expect(SCAN_COOLDOWN_MS).toBe(3000);
  });
});
