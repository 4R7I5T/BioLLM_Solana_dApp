import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';

interface Props {
  productId: string;
  price: string;
  credits: number;
  onPurchase: (productId: string) => void;
  loading?: boolean;
  popular?: boolean;
}

export function IAPProductCard({ productId, price, credits, onPurchase, loading, popular }: Props) {
  return (
    <TouchableOpacity
      style={[styles.card, popular && styles.cardPopular]}
      onPress={() => onPurchase(productId)}
      disabled={loading}
    >
      {popular && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>BEST VALUE</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.price}>{price}</Text>
        <Text style={styles.credits}>${credits.toFixed(2)} credits</Text>
        <Text style={styles.perChat}>~{Math.floor(credits / 0.001).toLocaleString()} chats</Text>
      </View>
      {loading ? (
        <ActivityIndicator size="small" color={colors.teal} />
      ) : (
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardPopular: {
    borderColor: colors.teal,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: spacing.lg,
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    color: colors.bg,
    fontSize: 9,
    fontFamily: typography.fontFamilyBold,
    letterSpacing: 1,
  },
  content: {
    flex: 1,
  },
  price: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontFamily: typography.fontFamilyBold,
  },
  credits: {
    color: colors.teal,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    marginTop: 2,
  },
  perChat: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    marginTop: 2,
  },
});
