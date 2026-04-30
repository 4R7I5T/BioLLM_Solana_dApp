import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';
import type { BrainRegionActivity, ChatMessage, NeuralData } from '../../constants/types';
import { StreamingText } from './StreamingText';

const THINKING_PHRASES = [
  'thinking...',
  'brewing...',
  'learning...',
  'neurons firing...',
  'sensing patterns...',
  'forming connections...',
];

interface Props {
  message: ChatMessage;
}

const REGION_LABELS: Record<string, string> = {
  cortex: 'Cortex',
  thalamus: 'Thalamus',
  hippocampus: 'Hippocampus',
  amygdala: 'Amygdala',
  basal_ganglia: 'Basal Ganglia',
  cerebellum: 'Cerebellum',
  locus_coeruleus: 'Locus Coeruleus',
  vta: 'VTA',
  raphe: 'Raphe',
  basal_forebrain: 'Basal Forebrain',
};

function formatMetric(value: number | undefined, decimals = 3) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}

function formatCompactNumber(value: number | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0';
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 10_000) return `${Math.round(value / 1_000)}k`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(Math.round(value));
}

function formatRegionName(key: string) {
  if (REGION_LABELS[key]) return REGION_LABELS[key];
  return key
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function clampPercent(value: number | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getRegionRows(data: NeuralData) {
  const regions = data.brain?.regions;
  if (regions) {
    return Object.entries(regions)
      .map(([key, region]: [string, BrainRegionActivity]) => ({
        name: formatRegionName(key),
        count: Math.max(0, Math.round(region.spikes ?? 0)),
      }))
      .sort((a, b) => b.count - a.count);
  }

  return [
    { name: 'Basal Ganglia', count: Math.max(1, Math.round(data.spikes * 0.5)) },
    { name: 'Thalamus', count: Math.max(1, Math.round(data.active_channels * 0.8)) },
    { name: 'Cerebral Cortex', count: Math.max(1, Math.round(data.spikes * 0.3)) },
    { name: 'Cerebellum', count: Math.max(1, Math.round(data.active_channels * 0.4)) },
    { name: 'Amygdala', count: Math.max(1, Math.round(data.rho * 30)) },
    { name: 'Hippocampus', count: Math.max(1, Math.round(data.lzc * 20)) },
  ].sort((a, b) => b.count - a.count);
}

export function ChatBubble({ message }: Props) {
  const isUser = message.role === 'user';
  const [showNeural, setShowNeural] = useState(false);
  const hasNeural = !isUser && message.neuralData && !message.isStreaming;

  const handleFlipToNeural = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowNeural(true);
  }, []);

  const handleFlipToMessage = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowNeural(false);
  }, []);

  if (isUser) {
    return (
      <View style={[styles.container, styles.userContainer]}>
        <View style={styles.header}>
          <Text style={[styles.name, styles.userName]}>You</Text>
        </View>
        <View style={[styles.bubble, styles.userBubble]}>
          <Text style={[styles.messageText, styles.userText]}>{message.content}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.botContainer]} key={showNeural ? 'neural' : 'msg'}>
      {!showNeural ? (
        <>
          <View style={styles.header}>
            <View style={styles.botAvatar}><Text style={styles.avatarText}>B</Text></View>
            <Text style={styles.name}>BioLLM</Text>
          </View>
          <View style={[styles.bubble, styles.botBubble]}>
            {message.isStreaming && !message.content ? (
              <ThinkingIndicator />
            ) : message.isStreaming ? (
              <StreamingText text={message.content} />
            ) : (
              <Text style={styles.messageText}>{message.content}</Text>
            )}
          </View>
          {hasNeural && (
            <TouchableOpacity style={styles.neuralHint} onPress={handleFlipToNeural} activeOpacity={0.6}>
              <View style={styles.neuralHintPulse} />
              <Text style={styles.neuralHintText}>view neural activity</Text>
              <Ionicons name="swap-horizontal-outline" size={14} color={colors.teal} />
            </TouchableOpacity>
          )}
        </>
      ) : message.neuralData ? (
        <NeuralCardContent data={message.neuralData} onFlipBack={handleFlipToMessage} />
      ) : null}
    </View>
  );
}

function NeuralCardContent({ data: d, onFlipBack }: { data: NonNullable<ChatMessage['neuralData']>; onFlipBack: () => void }) {
  const metrics = d.brain?.consciousness_metrics;
  const modulators = d.brain?.modulators;
  const cScore = metrics?.cscore ?? d.c_score;
  const closure = metrics?.closure ?? d.closure;
  const lzc = metrics?.lzc ?? d.lzc;
  const selfModel = metrics?.self_model ?? Math.min(1, (d.closure + d.lzc) / 1.2);
  const ignition = metrics?.ignition ?? Math.min(1, d.c_score * 0.8 + d.rho * 0.5);
  const criticality = metrics?.criticality ?? Math.min(1, d.lzc * 0.9 + d.rho * 0.6);
  const predError = metrics?.pred_error ?? Math.max(0, 1 - d.c_score - d.closure * 0.3);
  const totalSpikes = d.brain?.total_spikes ?? d.spikes;
  const regionSummary = d.brain?.active_regions ?? `${d.active_channels}/${d.total_channels}`;
  const ne = clampPercent(modulators?.norepinephrine ?? d.spikes * 0.4 + d.c_score * 20);
  const da = clampPercent(modulators?.dopamine ?? d.active_channels * 1.5 + d.closure * 30);
  const sht = clampPercent(modulators?.serotonin ?? d.lzc * 80 + d.rho * 40);
  const ach = clampPercent(modulators?.acetylcholine ?? d.c_score * 50 + d.spikes * 0.2);
  const regions = getRegionRows(d);

  return (
    <View style={styles.neuralCard}>
      {/* Header */}
      <View style={styles.neuralHeader}>
        <View style={styles.neuralDot} />
        <Text style={styles.neuralTitle}>Neuron Culture</Text>
        <Text style={styles.neuralCScore}>{formatMetric(cScore)}</Text>
        <Text style={styles.neuralHeaderMuted}>{formatCompactNumber(totalSpikes)} sp</Text>
        <Text style={styles.neuralHeaderMuted}>{regionSummary}</Text>
      </View>

      {/* Consciousness Metrics */}
      <Text style={styles.sectionLabel}>CONSCIOUSNESS METRICS</Text>
      <View style={styles.metricsGrid}>
        <MetricTile value={formatMetric(cScore)} label="C-SCORE" color={colors.teal} />
        <MetricTile value={formatCompactNumber(totalSpikes)} label="SPIKES" />
        <MetricTile value={regionSummary} label={d.brain ? 'REGIONS' : 'CHANNELS'} />
      </View>
      <View style={styles.metricsGrid}>
        <MetricTile value={formatMetric(closure)} label="CLOSURE" />
        <MetricTile value={formatMetric(lzc)} label="LZC" />
        <MetricTile value={formatMetric(selfModel)} label="SELF-MODEL" />
      </View>
      <View style={styles.metricsGrid}>
        <MetricTile value={formatMetric(ignition)} label="IGNITION" />
        <MetricTile value={formatMetric(criticality)} label="CRITICALITY" />
        <MetricTile value={formatMetric(predError)} label="PRED. ERROR" />
      </View>

      {/* Neuromodulators */}
      <Text style={styles.sectionLabel}>NEUROMODULATORS</Text>
      <ModBar label="NE" value={ne} color="#ff6b6b" />
      <ModBar label="DA" value={da} color="#a8e06c" />
      <ModBar label="5HT" value={sht} color="#ff6b9d" />
      <ModBar label="ACh" value={ach} color="#ffaa00" />

      {/* Active Regions */}
      <Text style={styles.sectionLabel}>ACTIVE REGIONS</Text>
      <View style={styles.regionsWrap}>
        {regions.map((r) => (
          <View key={r.name} style={styles.regionTag}>
            <Text style={styles.regionName}>{r.name}</Text>
            <Text style={styles.regionCount}>{formatCompactNumber(r.count)}</Text>
          </View>
        ))}
      </View>

      {/* Back button */}
      <TouchableOpacity style={styles.flipButton} onPress={onFlipBack} activeOpacity={0.6}>
        <Ionicons name="chatbubble-outline" size={16} color={colors.teal} />
        <Text style={styles.flipText}>back to message</Text>
        <Ionicons name="swap-horizontal-outline" size={16} color={colors.teal} />
      </TouchableOpacity>
    </View>
  );
}

function ThinkingIndicator() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setIdx((i) => (i + 1) % THINKING_PHRASES.length), 2000);
    return () => clearInterval(interval);
  }, []);
  return (
    <View style={styles.thinkingRow}>
      <ActivityIndicator size="small" color={colors.teal} />
      <Text style={styles.thinkingText}>{THINKING_PHRASES[idx]}</Text>
    </View>
  );
}

function MetricTile({ value, label, color }: { value: string; label: string; color?: string }) {
  return (
    <View style={styles.metricTile}>
      <Text
        style={[styles.metricValue, color ? { color } : null]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {value}
      </Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function ModBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.modRow}>
      <Text style={styles.modLabel}>{label}</Text>
      <View style={styles.modTrack}>
        <View style={[styles.modFill, { width: `${Math.min(100, value)}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.modValue, { color }]}>{value}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  userContainer: { alignItems: 'flex-end' },
  botContainer: { alignItems: 'flex-start' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  botAvatar: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.teal, justifyContent: 'center', alignItems: 'center',
    marginRight: spacing.xs,
  },
  avatarText: { color: colors.bg, fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold },
  name: { color: colors.textSecondary, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily },
  userName: { marginRight: spacing.xs },

  bubble: {
    maxWidth: '85%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  userBubble: { backgroundColor: colors.accent, borderBottomRightRadius: borderRadius.sm },
  botBubble: { backgroundColor: colors.surfaceElevated, borderBottomLeftRadius: borderRadius.sm, minHeight: 36 },
  messageText: { color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamily, lineHeight: 22, minHeight: 22 },
  userText: { color: '#ffffff' },

  // Thinking
  thinkingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
  thinkingText: { color: colors.textSecondary, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, fontStyle: 'italic' },

  // Neural hint button
  neuralHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.tealFaint,
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  neuralHintPulse: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.teal,
  },
  neuralHintText: { color: colors.teal, fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold, flex: 1 },

  // Neural flip card
  neuralCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.tealFaint,
  },
  neuralHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md,
    paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.surfaceElevated,
  },
  neuralDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.teal },
  neuralTitle: { color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold, flex: 1 },
  neuralCScore: { color: colors.teal, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  neuralHeaderMuted: { color: colors.textMuted, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily },

  sectionLabel: {
    color: colors.textMuted, fontSize: 10, fontFamily: typography.fontFamilyBold,
    letterSpacing: 1.5, marginTop: spacing.lg, marginBottom: spacing.sm,
  },
  metricsGrid: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  metricTile: { flex: 1, backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.sm, padding: spacing.md },
  metricValue: { color: colors.text, fontSize: typography.sizes.lg, fontFamily: typography.fontFamilyBold },
  metricLabel: { color: colors.textMuted, fontSize: 9, fontFamily: typography.fontFamily, letterSpacing: 0.5, marginTop: 2 },

  // Neuromodulators
  modRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  modLabel: { color: colors.text, fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold, width: 28 },
  modTrack: { flex: 1, height: 6, backgroundColor: colors.surfaceElevated, borderRadius: 3, overflow: 'hidden' },
  modFill: { height: '100%', borderRadius: 3 },
  modValue: { fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold, width: 36, textAlign: 'right' },

  // Active regions
  regionsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  regionTag: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.sm,
    paddingVertical: spacing.xs, paddingHorizontal: spacing.md,
  },
  regionName: { color: colors.text, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily },
  regionCount: { color: colors.teal, fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold },

  // Flip button
  flipButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    marginTop: spacing.lg, paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.surfaceElevated,
  },
  flipText: { color: colors.teal, fontSize: typography.sizes.sm, fontFamily: typography.fontFamilyBold },
});
