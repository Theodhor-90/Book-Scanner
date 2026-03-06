import { useRef, useCallback } from 'react';
import {
  isValidIsbn13,
  isValidIsbn10,
  normalizeToIsbn13,
  SCAN_COOLDOWN_MS,
} from '../utils/isbn';

export function useIsbnScanner(
  onIsbnScanned: (isbn13: string) => void,
): { processBarcode: (rawValue: string) => void } {
  const recentScans = useRef<Map<string, number>>(new Map());

  const processBarcode = useCallback(
    (rawValue: string): void => {
      let isbn13: string;

      if (isValidIsbn13(rawValue)) {
        isbn13 = rawValue;
      } else if (isValidIsbn10(rawValue)) {
        isbn13 = normalizeToIsbn13(rawValue);
      } else {
        return;
      }

      const lastScanned = recentScans.current.get(isbn13);
      if (lastScanned !== undefined && Date.now() - lastScanned < SCAN_COOLDOWN_MS) {
        return;
      }

      recentScans.current.set(isbn13, Date.now());
      onIsbnScanned(isbn13);
    },
    [onIsbnScanned],
  );

  return { processBarcode };
}
