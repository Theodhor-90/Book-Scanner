import { useEffect, useRef, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import Toast from 'react-native-toast-message';
import { useSettings } from '../contexts/SettingsContext';

export function useScanFeedback(): { triggerFeedback: (isbn: string) => void } {
  const { hapticFeedback, scanSound } = useSettings();
  const settingsRef = useRef({ hapticFeedback, scanSound });
  settingsRef.current = { hapticFeedback, scanSound };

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
    if (settingsRef.current.hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    if (settingsRef.current.scanSound && soundRef.current) {
      soundRef.current.replayAsync();
    }

    Toast.show({
      type: 'success',
      text1: 'ISBN Scanned',
      text2: isbn,
      position: 'bottom',
      visibilityTime: 2000,
    });
  }, []);

  return { triggerFeedback };
}
