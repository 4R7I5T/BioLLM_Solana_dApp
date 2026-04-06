import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
} from 'react-native-reanimated';
import {
  colors,
  MEA_GRID_SIZE,
  MEA_RESERVED_CHANNELS,
  INTENSITY_HOT_THRESHOLD,
  INTENSITY_WARM_THRESHOLD,
} from '../../constants/theme';

interface Props {
  channels: number[];
  intensities: number[];
  machine?: 'A' | 'B';
  size?: number;
}

export function MEAGrid({ channels, intensities, machine = 'A', size = 160 }: Props) {
  const cellSize = (size - (MEA_GRID_SIZE - 1) * 2) / MEA_GRID_SIZE;

  // Build channel → intensity map
  const channelMap = useMemo(() => {
    const map: Record<number, number> = {};
    channels?.forEach((ch, i) => {
      map[ch] = intensities?.[i] ?? 0;
    });
    return map;
  }, [channels, intensities]);

  const hotColor = machine === 'B' ? colors.meaHotB : colors.meaHotA;
  const warmColor = machine === 'B' ? colors.meaWarmB : colors.meaWarmA;
  const coolColor = machine === 'B' ? colors.meaCoolB : colors.meaCoolA;

  const cells = useMemo(() => {
    const result = [];
    for (let i = 0; i < MEA_GRID_SIZE * MEA_GRID_SIZE; i++) {
      const isReserved = MEA_RESERVED_CHANNELS.includes(i);
      const intensity = channelMap[i] ?? 0;

      let cellColor: string = colors.meaInactive;
      if (isReserved) {
        cellColor = colors.meaReserved;
      } else if (intensity > INTENSITY_HOT_THRESHOLD) {
        cellColor = hotColor;
      } else if (intensity > INTENSITY_WARM_THRESHOLD) {
        cellColor = warmColor;
      } else if (intensity > 0) {
        cellColor = coolColor;
      }

      result.push(
        <MEACell
          key={i}
          size={cellSize}
          color={cellColor}
          intensity={intensity}
          isReserved={isReserved}
          index={i}
        />,
      );
    }
    return result;
  }, [channelMap, cellSize, hotColor, warmColor, coolColor]);

  return (
    <View style={[styles.grid, { width: size, height: size }]}>
      {cells}
    </View>
  );
}

function MEACell({
  size,
  color,
  intensity,
  isReserved,
  index,
}: {
  size: number;
  color: string;
  intensity: number;
  isReserved: boolean;
  index: number;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    if (isReserved || intensity <= 0) {
      return { backgroundColor: color, transform: [{ scale: 1 }] };
    }

    // Fire animation: scale pulse based on intensity
    const delay = Math.max(0, (1 - intensity) * 300);
    return {
      backgroundColor: color,
      transform: [
        {
          scale: withDelay(
            delay,
            withSequence(
              withTiming(1.15, { duration: 150 }),
              withTiming(1, { duration: 300 }),
            ),
          ),
        },
      ],
    };
  }, [color, intensity, isReserved]);

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: 2,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
});
