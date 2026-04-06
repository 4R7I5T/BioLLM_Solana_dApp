import { create } from 'zustand';
import type { Currency } from '../constants/solana';

interface WalletState {
  address: string | null;
  connected: boolean;
  provider: 'phantom' | 'solflare' | null;
  balanceUsd: number;
  balanceSol: number;
  selectedCurrency: Currency;
  isLoading: boolean;

  connect: (address: string, provider: 'phantom' | 'solflare') => void;
  disconnect: () => void;
  setBalanceUsd: (balance: number) => void;
  setBalanceSol: (balance: number) => void;
  setSelectedCurrency: (currency: Currency) => void;
  setLoading: (loading: boolean) => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  address: null,
  connected: false,
  provider: null,
  balanceUsd: 0,
  balanceSol: 0,
  selectedCurrency: 'SOL',
  isLoading: false,

  connect: (address, provider) =>
    set({ address, connected: true, provider }),
  disconnect: () =>
    set({
      address: null,
      connected: false,
      provider: null,
      balanceUsd: 0,
      balanceSol: 0,
    }),
  setBalanceUsd: (balanceUsd) => set({ balanceUsd }),
  setBalanceSol: (balanceSol) => set({ balanceSol }),
  setSelectedCurrency: (selectedCurrency) => set({ selectedCurrency }),
  setLoading: (isLoading) => set({ isLoading }),
}));
