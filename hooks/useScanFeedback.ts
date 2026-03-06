import { useEffect, useRef, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import Toast from 'react-native-toast-message';

const hapticEnabled = true;
const soundEnabled = true;
const toastEnabled = true;
const duplicateWarningEnabled = true;

export function useScanFeedback(): { triggerFeedback: (isbn: string) => void } {
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadSound() {
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/sounds/scan-beep.mp3')
      );
      if (mounted) {
        soundRef.current = sound;
      } else {
        await sound.unloadAsync();
      }
    }

    loadSound();

    return () => {
      mounted = false;
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const triggerFeedback = useCallback((isbn: string) => {
    if (hapticEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    if (soundEnabled && soundRef.current) {
      soundRef.current.replayAsync();
    }

    if (toastEnabled) {
      Toast.show({
        type: 'success',
        text1: 'ISBN Scanned',
        text2: isbn,
        position: 'bottom',
        visibilityTime: 2000,
      });
    }
  }, []);

  return { triggerFeedback };
}
