import * as SecureStore from 'expo-secure-store';

const KEYS = {
  WALLET_ADDRESS: 'biollm_wallet_address',
  WALLET_PROVIDER: 'biollm_wallet_provider',
  HAS_MNEMONIC: 'biollm_has_mnemonic',
  SESSION_ID: 'biollm_session_id',
  PUSH_TOKEN: 'biollm_push_token',
  BIOMETRIC_ENABLED: 'biollm_biometric_enabled',
  DEFAULT_CURRENCY: 'biollm_default_currency',
  ONBOARDING_COMPLETE: 'biollm_onboarding_complete',
} as const;

export const secureStorage = {
  // Wallet
  async getWalletAddress(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.WALLET_ADDRESS);
  },
  async setWalletAddress(address: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.WALLET_ADDRESS, address);
  },
  async clearWalletAddress(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.WALLET_ADDRESS);
  },

  // Wallet provider
  async getWalletProvider(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.WALLET_PROVIDER);
  },
  async setWalletProvider(provider: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.WALLET_PROVIDER, provider);
  },

  // Session
  async getSessionId(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.SESSION_ID);
  },
  async setSessionId(id: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.SESSION_ID, id);
  },

  // Push token
  async getPushToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.PUSH_TOKEN);
  },
  async setPushToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.PUSH_TOKEN, token);
  },

  // Biometric
  async getBiometricEnabled(): Promise<boolean> {
    const val = await SecureStore.getItemAsync(KEYS.BIOMETRIC_ENABLED);
    return val === 'true';
  },
  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(KEYS.BIOMETRIC_ENABLED, String(enabled));
  },

  // Default currency
  async getDefaultCurrency(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.DEFAULT_CURRENCY);
  },
  async setDefaultCurrency(currency: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.DEFAULT_CURRENCY, currency);
  },

  // Mnemonic presence flag (no biometric — just tracks if a wallet exists)
  async getHasMnemonic(): Promise<boolean> {
    const val = await SecureStore.getItemAsync(KEYS.HAS_MNEMONIC);
    return val === 'true';
  },
  async setHasMnemonic(has: boolean): Promise<void> {
    if (has) {
      await SecureStore.setItemAsync(KEYS.HAS_MNEMONIC, 'true');
    } else {
      await SecureStore.deleteItemAsync(KEYS.HAS_MNEMONIC);
    }
  },

  // Auto-pay
  async getAutoPay(): Promise<boolean> {
    const val = await SecureStore.getItemAsync('biollm_auto_pay');
    return val === 'true';
  },
  async setAutoPay(on: boolean): Promise<void> {
    await SecureStore.setItemAsync('biollm_auto_pay', String(on));
  },

  // Free messages
  async getFreeMessages(): Promise<number> {
    const val = await SecureStore.getItemAsync('biollm_free_messages');
    if (val === null) return 5; // default 5 free
    return parseInt(val, 10);
  },
  async setFreeMessages(count: number): Promise<void> {
    await SecureStore.setItemAsync('biollm_free_messages', String(count));
  },

  // Onboarding
  async getOnboardingComplete(): Promise<boolean> {
    const val = await SecureStore.getItemAsync(KEYS.ONBOARDING_COMPLETE);
    return val === 'true';
  },
  async setOnboardingComplete(): Promise<void> {
    await SecureStore.setItemAsync(KEYS.ONBOARDING_COMPLETE, 'true');
  },

  // Clear all
  async clearAll(): Promise<void> {
    await Promise.all([
      ...Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)),
      SecureStore.deleteItemAsync('biollm_wallet_mnemonic'),
    ]);
  },
};
