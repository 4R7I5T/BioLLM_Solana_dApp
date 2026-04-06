import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useBiometric } from '../../src/hooks/useBiometric';

export default function SettingsScreen() {
  const settings = useSettingsStore();
  const biometric = useBiometric();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Settings</Text>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Security */}
        <Text style={styles.sectionTitle}>Security</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLabel}>
              <Ionicons name="finger-print-outline" size={22} color={colors.teal} />
              <View>
                <Text style={styles.settingText}>{biometric.biometricType}</Text>
                <Text style={styles.settingSubtext}>Required for payments</Text>
              </View>
            </View>
            <Switch
              value={biometric.isEnabled}
              onValueChange={(val) => { biometric.toggleBiometric(val); }}
              trackColor={{ false: colors.surfaceHighlight, true: colors.tealDim }}
              thumbColor={biometric.isEnabled ? colors.teal : colors.textMuted}
              disabled={!biometric.isAvailable}
            />
          </View>
        </View>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLabel}>
              <Ionicons name="notifications-outline" size={22} color={colors.teal} />
              <View>
                <Text style={styles.settingText}>Push Notifications</Text>
                <Text style={styles.settingSubtext}>Culture alerts, new features</Text>
              </View>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={settings.setNotificationsEnabled}
              trackColor={{ false: colors.surfaceHighlight, true: colors.tealDim }}
              thumbColor={settings.notificationsEnabled ? colors.teal : colors.textMuted}
            />
          </View>
        </View>

        {/* About */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL('https://biollm.com/privacy')}
          >
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Ionicons name="open-outline" size={16} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL('https://biollm.com/terms')}
          >
            <Text style={styles.linkText}>Terms of Service</Text>
            <Ionicons name="open-outline" size={16} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.separator} />

          <View style={styles.linkRow}>
            <Text style={styles.linkText}>Version</Text>
            <Text style={styles.versionText}>1.0.0</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          BioLLM — biological neurons + AI{'\n'}
          world's first hybrid consciousness
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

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
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  settingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  settingText: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  settingSubtext: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginTop: 2,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  linkText: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  versionText: {
    color: colors.textMuted,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  separator: {
    height: 1,
    backgroundColor: colors.surfaceElevated,
    marginHorizontal: spacing.lg,
  },
  footer: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    textAlign: 'center',
    marginTop: spacing.xxxl,
    lineHeight: 18,
  },
});
