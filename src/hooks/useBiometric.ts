import { useState, useCallback, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { secureStorage } from '../services/secureStorage';
import { useSettingsStore } from '../store/settingsStore';

export function useBiometric() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('Biometric');
  const settings = useSettingsStore();

  useEffect(() => {
    checkAvailability();
  }, []);

  const checkAvailability = useCallback(async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setIsAvailable(compatible && enrolled);

      if (compatible) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('Biometric Authentication');
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('Biometric Authentication');
        }
      }

      // Restore setting
      const enabled = await secureStorage.getBiometricEnabled();
      settings.setBiometricEnabled(enabled);
    } catch {
      setIsAvailable(false);
    }
  }, []);

  const authenticate = useCallback(
    async (reason?: string): Promise<boolean> => {
      if (!settings.biometricEnabled || !isAvailable) return true; // Skip if disabled

      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: reason ?? 'Authenticate to continue',
          fallbackLabel: 'Use passcode',
          disableDeviceFallback: false,
        });
        return result.success;
      } catch {
        return false;
      }
    },
    [settings.biometricEnabled, isAvailable],
  );

  const toggleBiometric = useCallback(
    async (enabled: boolean) => {
      if (enabled && isAvailable) {
        // Verify user can authenticate before enabling
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Enable biometric authentication',
          fallbackLabel: 'Use passcode',
        });
        if (!result.success) return false;
      }
      settings.setBiometricEnabled(enabled);
      await secureStorage.setBiometricEnabled(enabled);
      return true;
    },
    [isAvailable],
  );

  return {
    isAvailable,
    biometricType,
    isEnabled: settings.biometricEnabled,
    authenticate,
    toggleBiometric,
  };
}
