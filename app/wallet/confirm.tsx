import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';

export default function ConfirmSeedScreen() {
  const { mnemonic } = useLocalSearchParams<{ mnemonic: string }>();
  const wallet = useSolanaWallet();
  const words = (mnemonic ?? '').split(' ');

  // Pick 3 random word indices to verify
  const checkIndices = useMemo(() => {
    const indices: number[] = [];
    while (indices.length < 3) {
      const idx = Math.floor(Math.random() * 12);
      if (!indices.includes(idx)) indices.push(idx);
    }
    return indices.sort((a, b) => a - b);
  }, []);

  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (idx: number, value: string) => {
    setInputs((prev) => ({ ...prev, [idx]: value.toLowerCase().trim() }));
    setError('');
  };

  const handleConfirm = async () => {
    // Verify all 3 words
    for (const idx of checkIndices) {
      if (inputs[idx] !== words[idx]) {
        setError(`Word #${idx + 1} is incorrect. Please check your backup and try again.`);
        return;
      }
    }

    setLoading(true);
    try {
      await wallet.createWallet(mnemonic!);
      router.replace('/(tabs)/wallet');
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to create wallet');
    } finally {
      setLoading(false);
    }
  };

  const allFilled = checkIndices.every((idx) => inputs[idx]?.length > 0);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Ionicons name="shield-checkmark-outline" size={32} color={colors.teal} />
          <Text style={styles.title}>Verify Backup</Text>
          <Text style={styles.subtitle}>
            Enter the following words from your seed phrase to confirm you've backed it up.
          </Text>
        </View>

        <View style={styles.inputs}>
          {checkIndices.map((idx) => (
            <View key={idx} style={styles.inputRow}>
              <Text style={styles.inputLabel}>Word #{idx + 1}</Text>
              <TextInput
                style={styles.textInput}
                value={inputs[idx] ?? ''}
                onChangeText={(v) => handleInputChange(idx, v)}
                placeholder={`Enter word #${idx + 1}`}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
          ))}
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="close-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.primaryButton, (!allFilled || loading) && styles.buttonDisabled]}
          onPress={handleConfirm}
          disabled={!allFilled || loading}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? 'Creating Wallet...' : 'Confirm & Create Wallet'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back & View Seed Phrase</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fontFamilyBold,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    textAlign: 'center',
    lineHeight: 18,
  },
  inputs: {
    gap: spacing.lg,
  },
  inputRow: {
    gap: spacing.xs,
  },
  inputLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamilyBold,
  },
  textInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    color: colors.text,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamily,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  errorCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    color: colors.error,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
  },
  primaryButton: {
    marginTop: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.teal,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: colors.bg,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold,
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  backButtonText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
  },
});
