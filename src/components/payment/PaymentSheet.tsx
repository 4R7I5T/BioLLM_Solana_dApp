import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';
import { CURRENCY_LABELS, type Currency } from '../../constants/solana';
import { CHAT_COST_USD } from '../../constants/api';

interface Props {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  currency: Currency;
  amount: string;
  surgeMultiplier?: number;
  loading?: boolean;
}

export function PaymentSheet({
  visible,
  onClose,
  onConfirm,
  currency,
  amount,
  surgeMultiplier = 1,
  loading,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Confirm Payment</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Amount</Text>
            <Text style={styles.value}>{amount} {CURRENCY_LABELS[currency]}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Chat Cost</Text>
            <Text style={styles.value}>${CHAT_COST_USD}</Text>
          </View>

          {surgeMultiplier > 1 && (
            <View style={styles.row}>
              <Text style={styles.label}>Surge</Text>
              <Text style={[styles.value, styles.surgeText]}>{surgeMultiplier.toFixed(1)}x</Text>
            </View>
          )}

          <View style={styles.divider} />

          <TouchableOpacity
            style={[styles.confirmButton, loading && styles.buttonDisabled]}
            onPress={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.bg} />
            ) : (
              <>
                <Ionicons name="wallet-outline" size={20} color={colors.bg} />
                <Text style={styles.confirmText}>Pay with {CURRENCY_LABELS[currency]}</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.xxl,
    paddingBottom: spacing.xxxl + 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceHighlight,
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontFamily: typography.fontFamilyBold,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold,
  },
  surgeText: {
    color: colors.warning,
  },
  divider: {
    height: 1,
    backgroundColor: colors.surfaceElevated,
    marginVertical: spacing.lg,
  },
  confirmButton: {
    flexDirection: 'row',
    backgroundColor: colors.teal,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  confirmText: {
    color: colors.bg,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold,
  },
  cancelButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
  },
});
