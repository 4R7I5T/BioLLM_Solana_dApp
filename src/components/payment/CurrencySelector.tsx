import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';
import { CURRENCY_LABELS, type Currency } from '../../constants/solana';

interface Props {
  selected: Currency;
  onSelect: (currency: Currency) => void;
  disabled?: boolean;
  showUsd?: boolean;
}

const CURRENCIES: Currency[] = ['SOL', 'USDC', 'BIOLLM', 'USD'];

export function CurrencySelector({ selected, onSelect, disabled, showUsd = true }: Props) {
  const options = showUsd ? CURRENCIES : CURRENCIES.filter((c) => c !== 'USD');

  return (
    <View style={styles.container}>
      {options.map((currency) => (
        <TouchableOpacity
          key={currency}
          style={[
            styles.option,
            selected === currency && styles.optionSelected,
            disabled && styles.optionDisabled,
          ]}
          onPress={() => onSelect(currency)}
          disabled={disabled}
        >
          <Text
            style={[
              styles.label,
              selected === currency && styles.labelSelected,
            ]}
          >
            {CURRENCY_LABELS[currency]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  option: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.tealGlow,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
  },
  labelSelected: {
    color: colors.teal,
    fontFamily: typography.fontFamilyBold,
  },
});
