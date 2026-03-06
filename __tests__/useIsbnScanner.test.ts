/**
 * @jest-environment jsdom
 */

import { renderHook, act } from '@testing-library/react';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import { SCAN_COOLDOWN_MS } from '../utils/isbn';

describe('useIsbnScanner', () => {
  it('forwards a valid ISBN-13 to the callback', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    act(() => {
      result.current.processBarcode('9780306406157');
    });

    expect(onIsbnScanned).toHaveBeenCalledTimes(1);
    expect(onIsbnScanned).toHaveBeenCalledWith('9780306406157');
  });

  it('normalizes a valid ISBN-10 to ISBN-13 and forwards it', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    act(() => {
      result.current.processBarcode('0306406152');
    });

    expect(onIsbnScanned).toHaveBeenCalledTimes(1);
    expect(onIsbnScanned).toHaveBeenCalledWith('9780306406157');
  });

  it('silently discards non-ISBN barcodes', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    act(() => {
      result.current.processBarcode('4006381333932');
    });
    act(() => {
      result.current.processBarcode('1234567890');
    });

    expect(onIsbnScanned).not.toHaveBeenCalled();
  });

  it('blocks duplicate ISBN within the cooldown window', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    act(() => {
      result.current.processBarcode('9780306406157');
    });
    expect(onIsbnScanned).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.processBarcode('9780306406157');
    });
    expect(onIsbnScanned).toHaveBeenCalledTimes(1);
  });

  it('allows duplicate ISBN after the cooldown expires', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    act(() => {
      result.current.processBarcode('9780306406157');
    });
    expect(onIsbnScanned).toHaveBeenCalledTimes(1);

    (Date.now as jest.Mock).mockReturnValue(now + SCAN_COOLDOWN_MS + 1);

    act(() => {
      result.current.processBarcode('9780306406157');
    });
    expect(onIsbnScanned).toHaveBeenCalledTimes(2);

    jest.restoreAllMocks();
  });
});
