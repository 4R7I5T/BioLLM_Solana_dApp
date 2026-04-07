import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';

export default function ImportWalletScreen() {
  const wallet = useSolanaWallet();
  const [phrase, setPhrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [derivedAddress, setDerivedAddress] = useState('');

  const normalizedPhrase = phrase.toLowerCase().trim().replace(/\s+/g, ' ');
  const wordCount = normalizedPhrase ? normalizedPhrase.split(' ').length : 0;
  const isValid = wordCount === 12 && wallet.validateMnemonic(normalizedPhrase);

  const handlePreview = () => {
    if (!isValid) {
      setError('Invalid seed phrase. Must be 12 valid BIP39 words.');
      return;
    }
    setError('');
    const address = wallet.getPublicKeyFromMnemonic(normalizedPhrase);
    setDerivedAddress(address);
  };

  const handleImport = async () => {
    setLoading(true);
    try {
      await wallet.importWallet(normalizedPhrase);
      router.replace('/(tabs)/wallet');
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to import wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="download-outline" size={32} color={colors.teal} />
          <Text style={styles.title}>Import Wallet</Text>
          <Text style={styles.subtitle}>
            Enter your 12-word seed phrase to restore an existing wallet.
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textArea}
            value={phrase}
            onChangeText={(v) => {
              setPhrase(v);
              setDerivedAddress('');
              setError('');
            }}
            placeholder="Enter your 12-word seed phrase separated by spaces..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            autoCapitalize="none"
            autoCorrect={false}
            textAlignVertical="top"
          />
          <Text style={styles.wordCount}>
            {wordCount}/12 words
          </Text>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="close-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {derivedAddress ? (
          <View style={styles.addressCard}>
            <Text style={styles.addressLabel}>Derived Address</Text>
            <Text style={styles.addressText}>{derivedAddress}</Text>
            <Text style={styles.addressHint}>
              Confirm this is your wallet address before importing.
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        {!derivedAddress ? (
          <TouchableOpacity
            style={[styles.secondaryButton, !isValid && styles.buttonDisabled]}
            onPress={handlePreview}
            disabled={!isValid}
          >
            <Ionicons name="eye-outline" size={20} color={colors.text} />
            <Text style={styles.secondaryButtonText}>Preview Address</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleImport}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Importing...' : 'Import Wallet'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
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
  inputContainer: {
    gap: spacing.xs,
  },
  textArea: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
    minHeight: 120,
    lineHeight: 22,
  },
  wordCount: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    textAlign: 'right',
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
  addressCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.tealFaint,
  },
  addressLabel: {
    color: colors.teal,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamilyBold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  addressText: {
    color: colors.text,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
  },
  addressHint: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
  },
  footer: {
    padding: spacing.xxl,
    paddingTop: spacing.md,
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.teal,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceElevated,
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
  secondaryButtonText: {
    color: colors.text,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold,
  },
});
