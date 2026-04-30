import React, { useCallback } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const biollmIcon = require('../../assets/icon.png');
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSettingsStore } from '../../src/store/settingsStore';
import { secureStorage } from '../../src/services/secureStorage';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
  const settings = useSettingsStore();

  const handleComplete = useCallback(async () => {
    await secureStorage.setOnboardingComplete();
    settings.setOnboardingComplete(true);
    router.replace('/(tabs)/chat');
  }, []);

  const handleConnectWallet = useCallback(async () => {
    await secureStorage.setOnboardingComplete();
    settings.setOnboardingComplete(true);
    router.replace('/(tabs)/wallet');
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo / Branding */}
        <View style={styles.logoContainer}>
          <Image source={biollmIcon} style={styles.logo} />
          <Text style={styles.title}>BioLLM</Text>
          <Text style={styles.tagline}>biological neurons + AI</Text>
        </View>

        {/* Description */}
        <View style={styles.features}>
          <FeatureItem
            icon="pulse-outline"
            title="Living Neural Culture"
            description="Chat powered by real biological neurons on a 64-channel MEA"
          />
          <FeatureItem
            icon="eye-outline"
            title="Consciousness Metrics"
            description="Watch C-Score, spike patterns, and neural closure in real-time"
          />
          <FeatureItem
            icon="shield-checkmark-outline"
            title="Pay Per Chat"
            description="$0.001 per message — pay with SOL, USDC, or $BioLLM on Solana"
          />
        </View>

        {/* Content Warning */}
        <View style={styles.warningCard}>
          <Ionicons name="warning-outline" size={18} color={colors.warning} />
          <Text style={styles.warningText}>
            17+ Content. BioLLM generates unrestricted AI responses guided by biological neural activity.
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleConnectWallet}>
            <Ionicons name="wallet-outline" size={22} color={colors.bg} />
            <Text style={styles.primaryButtonText}>Connect Wallet</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={handleComplete}>
            <Ionicons name="chatbubble-outline" size={22} color={colors.text} />
            <Text style={styles.secondaryButtonText}>Explore with Free Messages</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <View style={featureStyles.container}>
      <View style={featureStyles.iconContainer}>
        <Ionicons name={icon as any} size={24} color={colors.teal} />
      </View>
      <View style={featureStyles.content}>
        <Text style={featureStyles.title}>{title}</Text>
        <Text style={featureStyles.description}>{description}</Text>
      </View>
    </View>
  );
}

const featureStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.tealGlow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { flex: 1 },
  title: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginTop: 2,
    lineHeight: 18,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxxl,
  },
  logoContainer: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontFamily: 'SpaceGrotesk-Bold',
    letterSpacing: -1,
  },
  tagline: {
    color: colors.teal,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  features: {
    gap: spacing.xl,
  },
  warningCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: 'rgba(255, 170, 0, 0.1)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
    lineHeight: 16,
  },
  actions: {
    gap: spacing.md,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.teal,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
  },
  primaryButtonText: {
    color: colors.bg,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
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
  secondaryButtonText: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
});
