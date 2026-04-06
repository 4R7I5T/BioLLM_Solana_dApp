import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors } from '../../constants/theme';

interface Props {
  active: boolean;
  color?: string;
  size?: number;
  delay?: number;
}

export function SpikeAnimation({ active, color = colors.teal, size = 8, delay: delayMs = 0 }: Props) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (active) {
      scale.value = withDelay(
        delayMs,
        withSequence(
          withTiming(1.5, { duration: 100 }),
          withTiming(1, { duration: 200 }),
          withTiming(0, { duration: 300 }),
        ),
      );
      opacity.value = withDelay(
        delayMs,
        withSequence(
          withTiming(1, { duration: 100 }),
          withTiming(0.8, { duration: 200 }),
          withTiming(0, { duration: 300 }),
        ),
      );
    } else {
      scale.value = 0;
      opacity.value = 0;
    }
  }, [active, delayMs]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.spike,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  spike: {
    position: 'absolute',
  },
});
