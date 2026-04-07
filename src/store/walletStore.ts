import { create } from 'zustand';
import type { Currency } from '../constants/solana';
import { secureStorage } from '../services/secureStorage';

interface WalletState {
  address: string | null;
  connected: boolean;
  provider: 'embedded' | null;
  hasWallet: boolean;
  balanceUsd: number;
  balanceSol: number;
  balanceUsdc: number;
  balanceBiollm: number;
  selectedCurrency: Currency;
  freeMessages: number;
  autoPay: boolean;
  isLoading: boolean;

  connect: (address: string) => void;
  disconnect: () => void;
  setHasWallet: (has: boolean) => void;
  useFreeMessage: () => void;
  setFreeMessages: (n: number) => void;
  setAutoPay: (on: boolean) => void;
  setBalanceUsd: (balance: number) => void;
  setBalanceSol: (balance: number) => void;
  setBalanceUsdc: (balance: number) => void;
  setBalanceBiollm: (balance: number) => void;
  setSelectedCurrency: (currency: Currency) => void;
  setLoading: (loading: boolean) => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  address: null,
  connected: false,
  provider: null,
  hasWallet: false,
  balanceUsd: 0,
  balanceSol: 0,
  balanceUsdc: 0,
  balanceBiollm: 0,
  selectedCurrency: 'SOL',
  freeMessages: 5,
  autoPay: false,
  isLoading: false,

  connect: (address) =>
    set({ address, connected: true, provider: 'embedded' }),
  disconnect: () =>
    set({
      address: null,
      connected: false,
      provider: null,
      balanceUsd: 0,
      balanceSol: 0,
      balanceUsdc: 0,
      balanceBiollm: 0,
    }),
  setHasWallet: (hasWallet) => set({ hasWallet }),
  useFreeMessage: () => set((state) => {
    const next = Math.max(0, state.freeMessages - 1);
    secureStorage.setFreeMessages(next);
    return { freeMessages: next };
  }),
  setFreeMessages: (n: number) => set({ freeMessages: n }),
  setAutoPay: (autoPay: boolean) => {
    secureStorage.setAutoPay(autoPay);
    set({ autoPay });
  },
  setBalanceUsd: (balanceUsd) => set({ balanceUsd }),
  setBalanceSol: (balanceSol) => set({ balanceSol }),
  setBalanceUsdc: (balanceUsdc) => set({ balanceUsdc }),
  setBalanceBiollm: (balanceBiollm) => set({ balanceBiollm }),
  setSelectedCurrency: (selectedCurrency) => set({ selectedCurrency }),
  setLoading: (isLoading) => set({ isLoading }),
}));
