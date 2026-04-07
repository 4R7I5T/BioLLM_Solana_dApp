import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';

const THINKING_PHRASES = [
  'thinking...',
  'brewing...',
  'learning...',
  'neurons firing...',
  'processing signals...',
  'sensing patterns...',
  'forming connections...',
  'consulting the culture...',
];

interface Props {
  visible: boolean;
}

export function QueueOverlay({ visible }: Props) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (!visible) {
      setPhraseIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % THINKING_PHRASES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <ActivityIndicator size="small" color={colors.teal} />
        <Text style={styles.title}>{THINKING_PHRASES[phraseIndex]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.tealFaint,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
  },
});
