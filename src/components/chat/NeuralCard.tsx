import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, borderRadius, typography, MEA_GRID_SIZE, MEA_RESERVED_CHANNELS, INTENSITY_HOT_THRESHOLD, INTENSITY_WARM_THRESHOLD } from '../../constants/theme';
import type { NeuralData } from '../../constants/types';
import { MEAGrid } from '../neural/MEAGrid';

interface Props {
  data: NeuralData;
  compact?: boolean;
}

export function NeuralCard({ data, compact }: Props) {
  // Trigger haptic on hot channels
  React.useEffect(() => {
    const hasHot = data.intensities?.some((i) => i > INTENSITY_HOT_THRESHOLD);
    if (hasHot) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [data.intensities]);

  const machineColor = data.machine === 'B' ? colors.pink : colors.teal;

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.gridRow}>
        <MEAGrid
          channels={data.channels}
          intensities={data.intensities}
          machine={data.machine}
          size={compact ? 120 : 160}
        />
        <View style={styles.metrics}>
          <MetricRow label="C-Score" value={data.c_score?.toFixed(3) ?? '—'} color={machineColor} large />
          <MetricRow label="Spikes" value={String(data.spikes ?? 0)} />
          <MetricRow label="Channels" value={`${data.active_channels ?? 0}/${data.total_channels ?? 59}`} />
          <MetricRow label="Closure" value={data.closure?.toFixed(3) ?? '—'} />
          <MetricRow label="LZC" value={data.lzc?.toFixed(3) ?? '—'} />
          <MetricRow label="ρ" value={data.rho?.toFixed(3) ?? '—'} />
        </View>
      </View>
      {data.machine && (
        <Text style={[styles.machineLabel, { color: machineColor }]}>
          Machine {data.machine}
        </Text>
      )}
    </View>
  );
}

function MetricRow({ label, value, color, large }: { label: string; value: string; color?: string; large?: boolean }) {
  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, large && styles.metricLarge, color ? { color } : null]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.tealFaint,
  },
  cardCompact: {
    padding: spacing.sm,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metrics: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xs,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
  },
  metricValue: {
    color: colors.text,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamilyBold,
  },
  metricLarge: {
    fontSize: typography.sizes.lg,
  },
  machineLabel: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
