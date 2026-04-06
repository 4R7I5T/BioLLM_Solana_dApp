import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, typography } from '../../constants/theme';

interface Props {
  text: string;
}

export function StreamingText({ text }: Props) {
  const cursorOpacity = useSharedValue(1);

  useEffect(() => {
    cursorOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 500 }),
        withTiming(1, { duration: 500 }),
      ),
      -1,
      true,
    );
  }, []);

  const cursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text}</Text>
      <Animated.View style={[styles.cursor, cursorStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
  },
  text: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
    lineHeight: 22,
  },
  cursor: {
    width: 2,
    height: 16,
    backgroundColor: colors.teal,
    marginLeft: 2,
    marginBottom: 2,
  },
});
