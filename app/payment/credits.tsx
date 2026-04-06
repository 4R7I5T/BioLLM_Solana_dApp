import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useIAP } from '../../src/hooks/useIAP';
import { useWalletStore } from '../../src/store/walletStore';
import { IAPProductCard } from '../../src/components/payment/IAPProductCard';

export default function CreditsScreen() {
  const { products, loading, purchasing, error, initialize, purchase } = useIAP();
  const wallet = useWalletStore();

  useEffect(() => {
    initialize();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Buy Credits</Text>
        <Text style={styles.subtitle}>
          Credits are used to chat with BioLLM's biological neurons.{'\n'}
          Each chat costs $0.001.
        </Text>

        {wallet.connected && (
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>${wallet.balanceUsd.toFixed(4)}</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.teal} />
            <Text style={styles.loadingText}>Loading products...</Text>
          </View>
        ) : (
          <View style={styles.products}>
            {products.map((product, index) => (
              <IAPProductCard
                key={product.productId}
                productId={product.productId}
                price={product.price}
                credits={product.credits}
                onPurchase={purchase}
                loading={purchasing}
                popular={index === 2} // $9.99 is best value
              />
            ))}

            {products.length === 0 && !error && (
              <Text style={styles.noProducts}>
                In-app purchases are only available on device builds.
                Use EAS Build to test IAP.
              </Text>
            )}
          </View>
        )}

        <Text style={styles.disclaimer}>
          Credits are non-refundable. Apple/Google takes a 30% platform fee.
          Remaining value is added to your BioLLM balance.
        </Text>
      </ScrollView>
    </SafeAreaView>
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
  balanceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  balanceLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  balanceAmount: {
    color: colors.teal,
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    marginTop: spacing.xs,
  },
  errorCard: {
    backgroundColor: 'rgba(255, 68, 68, 0.15)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  products: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  noProducts: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    textAlign: 'center',
    padding: spacing.xl,
  },
  disclaimer: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    textAlign: 'center',
    lineHeight: 18,
  },
});
