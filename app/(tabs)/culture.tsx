import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useNeuralState } from '../../src/hooks/useNeuralState';
import { MEAGrid } from '../../src/components/neural/MEAGrid';
import { CScoreGauge } from '../../src/components/neural/CScoreGauge';

export default function CultureScreen() {
  const { culture, fetchCulture, startPolling, stopPolling, isPolling } = useNeuralState();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    startPolling();
    return () => stopPolling();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCulture();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Live Culture</Text>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.teal} />
        }
      >
        {/* Machine A */}
        <View style={styles.machineCard}>
          <View style={styles.machineHeader}>
            <View style={[styles.statusDot, culture.machineA.connected && styles.statusDotActive]} />
            <Text style={styles.machineTitle}>Machine A</Text>
            <Text style={styles.machineId}>{culture.machineA.id}</Text>
          </View>
          <Text style={styles.machineLabel}>Mature Culture (teal)</Text>

          <View style={styles.machineContent}>
            <MEAGrid
              channels={culture.machineA.responsiveChannels}
              intensities={Object.values(culture.machineA.channelActivity)}
              machine="A"
              size={180}
            />
            <CScoreGauge
              value={culture.machineA.cScore}
              size={100}
              color={colors.teal}
            />
          </View>

          <View style={styles.statsRow}>
            <StatItem label="Avg Spikes" value={culture.machineA.avgSpikes.toFixed(1)} />
            <StatItem label="Channels" value={String(culture.machineA.responsiveChannels.length)} />
            <StatItem label="Status" value={culture.machineA.connected ? 'Live' : 'Offline'} color={culture.machineA.connected ? colors.teal : colors.error} />
          </View>
        </View>

        {/* Cross-stim indicator */}
        {culture.crossStimActive && (
          <View style={styles.crossStim}>
            <Text style={styles.crossStimText}>Cross-Stimulation Active</Text>
            <Text style={styles.crossStimArrow}>A → B → A</Text>
          </View>
        )}

        {/* Machine B */}
        <View style={[styles.machineCard, styles.machineBCard]}>
          <View style={styles.machineHeader}>
            <View style={[styles.statusDot, styles.statusDotB, culture.machineB.connected && styles.statusDotActiveB]} />
            <Text style={styles.machineTitle}>Machine B</Text>
            <Text style={styles.machineId}>{culture.machineB.id}</Text>
          </View>
          <Text style={styles.machineLabel}>Young Culture (pink)</Text>

          <View style={styles.machineContent}>
            <MEAGrid
              channels={culture.machineB.responsiveChannels}
              intensities={Object.values(culture.machineB.channelActivity)}
              machine="B"
              size={180}
            />
            <CScoreGauge
              value={culture.machineB.cScore}
              size={100}
              color={colors.pink}
            />
          </View>

          <View style={styles.statsRow}>
            <StatItem label="Avg Spikes" value={culture.machineB.avgSpikes.toFixed(1)} />
            <StatItem label="Channels" value={String(culture.machineB.responsiveChannels.length)} />
            <StatItem label="Status" value={culture.machineB.connected ? 'Live' : 'Offline'} color={culture.machineB.connected ? colors.pink : colors.error} />
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.teal }]} />
            <Text style={styles.legendText}>Hot ({'>'}70%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.tealDim }]} />
            <Text style={styles.legendText}>Warm (35-70%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.tealFaint }]} />
            <Text style={styles.legendText}>Cool ({'<'}35%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.meaReserved }]} />
            <Text style={styles.legendText}>Reserved</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Polling every 5s{isPolling ? ' · Live' : ' · Paused'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatItem({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={statStyles.container}>
      <Text style={statStyles.label}>{label}</Text>
      <Text style={[statStyles.value, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  container: { alignItems: 'center', flex: 1 },
  label: { color: colors.textSecondary, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily ?? 'monospace' },
  value: { color: colors.text, fontSize: typography.sizes.lg, fontFamily: typography.fontFamilyBold ?? 'monospace', marginTop: 2 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  machineCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.tealFaint,
  },
  machineBCard: {
    borderColor: colors.pinkFaint,
  },
  machineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  statusDotActive: { backgroundColor: colors.teal },
  statusDotB: {},
  statusDotActiveB: { backgroundColor: colors.pink },
  machineTitle: {
    color: colors.text,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  machineId: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  machineLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginBottom: spacing.md,
  },
  machineContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  crossStim: {
    backgroundColor: colors.accentDim,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  crossStimText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  crossStimArrow: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginTop: spacing.xs,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.md,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  footer: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
