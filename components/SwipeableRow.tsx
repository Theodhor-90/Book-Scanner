import React, { useRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface SwipeableRowProps {
  onDelete: () => void;
  children: React.ReactNode;
}

const SWIPE_THRESHOLD = -80;
const ACTION_WIDTH = 80;

export default function SwipeableRow({ onDelete, children }: SwipeableRowProps) {
  const theme = useTheme();
  const translateX = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_evt, gestureState) => {
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && gestureState.dx < 0;
      },
      onPanResponderMove: (_evt, gestureState) => {
        translateX.setValue(Math.min(0, gestureState.dx));
      },
      onPanResponderRelease: (_evt, gestureState) => {
        if (gestureState.dx < SWIPE_THRESHOLD) {
          Animated.spring(translateX, {
            toValue: SWIPE_THRESHOLD,
            useNativeDriver: false,
          }).start();
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  return (
    <View style={styles.wrapper}>
      <Pressable style={[styles.deleteAction, { backgroundColor: theme.destructive }]} onPress={onDelete}>
        <Text style={[styles.deleteText, { color: theme.background }]}>Delete</Text>
      </Pressable>
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    position: 'relative',
  },
  deleteAction: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontWeight: 'bold',
  },
});
