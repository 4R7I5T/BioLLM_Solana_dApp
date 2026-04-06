import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';

interface Props {
  visible: boolean;
  position?: number;
  surgeMultiplier?: number;
}

export function QueueOverlay({ visible, position, surgeMultiplier }: Props) {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <ActivityIndicator size="small" color={colors.teal} />
        <Text style={styles.title}>Processing...</Text>
        {position && position > 0 && (
          <Text style={styles.subtitle}>Queue position: {position}</Text>
        )}
        {surgeMultiplier && surgeMultiplier > 1 && (
          <Text style={styles.surge}>{surgeMultiplier.toFixed(1)}x surge pricing active</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.tealFaint,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
  },
  surge: {
    color: colors.warning,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
  },
});
