import { create } from 'zustand';

interface SettingsState {
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  defaultCurrency: string;
  theme: 'dark' | 'light';
  onboardingComplete: boolean;

  setBiometricEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setDefaultCurrency: (currency: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setOnboardingComplete: (complete: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  biometricEnabled: false,
  notificationsEnabled: false,
  defaultCurrency: 'SOL',
  theme: 'dark',
  onboardingComplete: false,

  setBiometricEnabled: (biometricEnabled) => set({ biometricEnabled }),
  setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
  setDefaultCurrency: (defaultCurrency) => set({ defaultCurrency }),
  setTheme: (theme) => set({ theme }),
  setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
}));
