import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';
import { CurrencySelector } from '../../src/components/payment/CurrencySelector';

export default function WalletScreen() {
  const wallet = useSolanaWallet();

  const handleDisconnect = useCallback(async () => {
    await wallet.disconnect();
  }, [wallet.disconnect]);

  if (!wallet.connected) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.headerTitle}>Wallet</Text>
        <View style={styles.connectContainer}>
          <Ionicons name="wallet-outline" size={80} color={colors.textMuted} />
          <Text style={styles.connectTitle}>Connect Your Wallet</Text>
          <Text style={styles.connectSubtitle}>
            Pay per chat with SOL, USDC, or $BioLLM. Or buy USD credits with Apple/Google Pay.
          </Text>

          <TouchableOpacity style={styles.phantomButton} onPress={wallet.connectPhantom}>
            <Ionicons name="flash-outline" size={20} color="#ab9ff2" />
            <Text style={styles.phantomText}>Phantom</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.solflareButton} onPress={wallet.connectSolflare}>
            <Ionicons name="sunny-outline" size={20} color="#fc8c03" />
            <Text style={styles.solflareText}>Solflare</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.iapButton}
            onPress={() => router.push('/payment/credits')}
          >
            <Ionicons name="card-outline" size={20} color={colors.text} />
            <Text style={styles.iapText}>Buy Credits with Apple / Google Pay</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Wallet</Text>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Connected Wallet */}
        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <View style={styles.connectedDot} />
            <Text style={styles.walletProvider}>{wallet.provider}</Text>
          </View>
          <Text style={styles.walletAddress}>{wallet.formatAddress(wallet.address!)}</Text>
        </View>

        {/* Balances */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>USD Credits</Text>
          <Text style={styles.balanceAmount}>${wallet.balanceUsd.toFixed(4)}</Text>
          <Text style={styles.balanceChats}>
            ~{Math.floor(wallet.balanceUsd / 0.001).toLocaleString()} chats remaining
          </Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>SOL Balance</Text>
          <Text style={styles.balanceAmount}>{wallet.balanceSol.toFixed(4)} SOL</Text>
        </View>

        {/* Currency Selector */}
        <Text style={styles.sectionTitle}>Default Payment</Text>
        <CurrencySelector
          selected={wallet.selectedCurrency}
          onSelect={wallet.setSelectedCurrency}
        />

        {/* Actions */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/payment/credits')}
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.teal} />
          <Text style={styles.actionText}>Buy USD Credits</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={wallet.refreshBalance}>
          <Ionicons name="refresh-outline" size={22} color={colors.teal} />
          <Text style={styles.actionText}>Refresh Balance</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.disconnectButton} onPress={handleDisconnect}>
          <Ionicons name="log-out-outline" size={22} color={colors.error} />
          <Text style={styles.disconnectText}>Disconnect Wallet</Text>
        </TouchableOpacity>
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
  connectContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  connectTitle: {
    color: colors.text,
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  connectSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  phantomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(171, 159, 242, 0.15)',
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    width: '100%',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(171, 159, 242, 0.3)',
  },
  phantomText: {
    color: '#ab9ff2',
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  solflareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(252, 140, 3, 0.15)',
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    width: '100%',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(252, 140, 3, 0.3)',
  },
  solflareText: {
    color: '#fc8c03',
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.surfaceElevated,
  },
  dividerText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginHorizontal: spacing.md,
  },
  iapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    width: '100%',
    justifyContent: 'center',
  },
  iapText: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  walletCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  walletHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.teal,
  },
  walletProvider: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    textTransform: 'capitalize',
  },
  walletAddress: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  balanceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  balanceLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  balanceAmount: {
    color: colors.teal,
    fontSize: typography.sizes.title,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    marginTop: spacing.xs,
  },
  balanceChats: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  actionText: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  disconnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    padding: spacing.lg,
    marginTop: spacing.xxl,
  },
  disconnectText: {
    color: colors.error,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
});
