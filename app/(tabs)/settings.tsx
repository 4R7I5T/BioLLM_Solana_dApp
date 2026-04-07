import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useBiometric } from '../../src/hooks/useBiometric';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';

export default function SettingsScreen() {
  const settings = useSettingsStore();
  const biometric = useBiometric();
  const wallet = useSolanaWallet();
  const [seedVisible, setSeedVisible] = useState(false);
  const [seedPhrase, setSeedPhrase] = useState('');

  const handleViewSeed = useCallback(async () => {
    try {
      const phrase = await wallet.exportSeedPhrase();
      setSeedPhrase(phrase);
      setSeedVisible(true);
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not retrieve seed phrase');
    }
  }, [wallet.exportSeedPhrase]);

  const handleDeleteWallet = useCallback(() => {
    Alert.alert(
      'Delete Wallet',
      'This will permanently remove your wallet. Make sure you have your seed phrase backed up.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await wallet.deleteWallet();
            setSeedPhrase('');
            setSeedVisible(false);
          },
        },
      ],
    );
  }, [wallet.deleteWallet]);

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

        {/* Wallet */}
        {wallet.hasWallet && (
          <>
            <Text style={styles.sectionTitle}>Wallet</Text>
            <View style={styles.card}>
              <TouchableOpacity style={styles.linkRow} onPress={handleViewSeed}>
                <View style={styles.settingLabel}>
                  <Ionicons name="key-outline" size={22} color={colors.teal} />
                  <Text style={styles.linkText}>View Seed Phrase</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </TouchableOpacity>

              {seedVisible && seedPhrase ? (
                <View style={styles.seedInline}>
                  <Text style={styles.seedText}>{seedPhrase}</Text>
                  <TouchableOpacity onPress={() => { setSeedVisible(false); setSeedPhrase(''); }}>
                    <Ionicons name="eye-off-outline" size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
              ) : null}

              <View style={styles.separator} />

              <TouchableOpacity style={styles.linkRow} onPress={handleDeleteWallet}>
                <View style={styles.settingLabel}>
                  <Ionicons name="trash-outline" size={22} color={colors.error} />
                  <Text style={[styles.linkText, { color: colors.error }]}>Delete Wallet</Text>
                </View>
              </TouchableOpacity>
            </View>
          </>
        )}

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
  seedInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  seedText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    lineHeight: 16,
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
