import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useWalletStore } from '../../src/store/walletStore';

export default function FundWalletScreen() {
  const wallet = useWalletStore();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Fund Your Wallet</Text>
        <Text style={styles.subtitle}>
          Send SOL, USDC, or $BioLLM to your wallet address to start chatting.
          Each message costs ~$0.001.
        </Text>

        {wallet.address && (
          <View style={styles.addressCard}>
            <Text style={styles.addressLabel}>Your Wallet Address</Text>
            <Text style={styles.addressText} selectable>{wallet.address}</Text>
          </View>
        )}

        <View style={styles.stepsCard}>
          <Step number={1} title="Get SOL" description="Buy SOL on an exchange (Coinbase, Binance, etc.) or transfer from another wallet" />
          <Step number={2} title="Send to Your Address" description="Copy your wallet address above and send SOL, USDC, or $BioLLM to it" />
          <Step number={3} title="Start Chatting" description="Once funded, each message is paid on-chain via Solana" />
        </View>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => Linking.openURL('https://solscan.io/account/' + (wallet.address ?? ''))}
        >
          <Text style={styles.linkButtonText}>View on Solscan</Text>
          <Ionicons name="open-outline" size={16} color={colors.teal} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepDesc}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  addressCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  addressLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginBottom: spacing.sm,
  },
  addressText: {
    color: colors.teal,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    lineHeight: 20,
  },
  stepsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.tealGlow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: colors.teal,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  stepContent: { flex: 1 },
  stepTitle: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  stepDesc: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginTop: 2,
    lineHeight: 18,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.teal,
  },
  linkButtonText: {
    color: colors.teal,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
});
