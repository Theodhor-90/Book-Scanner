/**
 * @jest-environment jsdom
 */

const mockReplayAsync = jest.fn();
const mockUnloadAsync = jest.fn();

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));

jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn().mockResolvedValue({
        sound: { replayAsync: mockReplayAsync, unloadAsync: mockUnloadAsync },
      }),
    },
  },
}));

jest.mock('react-native-toast-message', () => ({
  __esModule: true,
  default: { show: jest.fn() },
}));

jest.mock('../assets/sounds/scan-beep.mp3', () => 'mock-sound-asset');

jest.mock('../contexts/SettingsContext', () => ({
  useSettings: () => ({
    hapticFeedback: true,
    scanSound: true,
    duplicateWarning: true,
  }),
}));

import { renderHook, act } from '@testing-library/react';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import Toast from 'react-native-toast-message';
import { useScanFeedback } from '../hooks/useScanFeedback';
import { useIsbnScanner } from '../hooks/useIsbnScanner';
import { SCAN_COOLDOWN_MS } from '../utils/isbn';

describe('useScanFeedback', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls Haptics.notificationAsync with Success type', async () => {
    const { result } = renderHook(() => useScanFeedback());
    await act(async () => {});

    act(() => {
      result.current.triggerFeedback('9780306406157');
    });

    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Success,
    );
  });

  it('calls sound.replayAsync on trigger', async () => {
    const { result } = renderHook(() => useScanFeedback());
    await act(async () => {});

    act(() => {
      result.current.triggerFeedback('9780306406157');
    });

    expect(mockReplayAsync).toHaveBeenCalledTimes(1);
  });

  it('calls Toast.show with correct parameters', async () => {
    const { result } = renderHook(() => useScanFeedback());
    await act(async () => {});

    act(() => {
      result.current.triggerFeedback('9780306406157');
    });

    expect(Toast.show).toHaveBeenCalledTimes(1);
    expect(Toast.show).toHaveBeenCalledWith({
      type: 'success',
      text1: 'ISBN Scanned',
      text2: '9780306406157',
      position: 'bottom',
      visibilityTime: 2000,
    });
  });

  it('fires all three feedback channels on each call', async () => {
    const { result } = renderHook(() => useScanFeedback());
    await act(async () => {});

    act(() => {
      result.current.triggerFeedback('9780306406157');
    });
    act(() => {
      result.current.triggerFeedback('9780131103627');
    });

    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(2);
    expect(mockReplayAsync).toHaveBeenCalledTimes(2);
    expect(Toast.show).toHaveBeenCalledTimes(2);
  });

  it('preloads sound on mount', async () => {
    renderHook(() => useScanFeedback());
    await act(async () => {});

    expect(Audio.Sound.createAsync).toHaveBeenCalledTimes(1);
  });

  it('unloads sound on unmount', async () => {
    const { unmount } = renderHook(() => useScanFeedback());
    await act(async () => {});

    unmount();

    expect(mockUnloadAsync).toHaveBeenCalled();
  });
});

describe('session counter behavior', () => {
  it('increments on unique scans', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    act(() => {
      result.current.processBarcode('9780306406157');
    });
    act(() => {
      result.current.processBarcode('9780131103627');
    });

    expect(onIsbnScanned).toHaveBeenCalledTimes(2);
  });

  it('does not increment on duplicate within cooldown', () => {
    const onIsbnScanned = jest.fn();
    const { result } = renderHook(() => useIsbnScanner(onIsbnScanned));

    act(() => {
      result.current.processBarcode('9780306406157');
    });
    act(() => {
      result.current.processBarcode('9780306406157');
    });

    expect(onIsbnScanned).toHaveBeenCalledTimes(1);
  });

  it('increments when same ISBN rescanned after cooldown', () => {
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
