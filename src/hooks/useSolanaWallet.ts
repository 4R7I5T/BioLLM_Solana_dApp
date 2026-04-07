import { useCallback } from 'react';
import { useWalletStore } from '../store/walletStore';
import { secureStorage } from '../services/secureStorage';
import { api } from '../services/api';
import {
  buildPaymentTransaction,
  sendAndConfirmTransaction,
  getSolBalance,
  getTokenBalance,
  formatAddress,
} from '../services/solana';
import {
  generateMnemonic,
  validateMnemonic,
  getPublicKeyFromMnemonic,
  storeMnemonic,
  retrieveMnemonic,
  deleteMnemonic,
  signTransaction,
} from '../services/walletKeyService';
import { USDC_MINT, BIOLLM_MINT } from '../constants/solana';
import type { Currency } from '../constants/solana';

export function useSolanaWallet() {
  const store = useWalletStore();

  const fetchBalances = useCallback(async (address: string) => {
    const [solBalance, usdcBalance, biollmBalance, walletData] = await Promise.all([
      getSolBalance(address).catch(() => 0),
      getTokenBalance(address, USDC_MINT).catch(() => 0),
      getTokenBalance(address, BIOLLM_MINT).catch(() => 0),
      api.getWalletBalance(address).catch(() => ({ balance_usd: 0 })),
    ]);
    store.setBalanceSol(solBalance);
    store.setBalanceUsdc(usdcBalance);
    store.setBalanceBiollm(biollmBalance);
    store.setBalanceUsd(walletData.balance_usd ?? 0);
  }, []);

  const createWallet = useCallback(async (mnemonic: string) => {
    store.setLoading(true);
    try {
      const address = getPublicKeyFromMnemonic(mnemonic);
      await storeMnemonic(mnemonic);
      await secureStorage.setWalletAddress(address);
      await secureStorage.setHasMnemonic(true);
      store.setHasWallet(true);
      store.connect(address);
      await fetchBalances(address);
    } finally {
      store.setLoading(false);
    }
  }, [fetchBalances]);

  const importWallet = useCallback(async (mnemonic: string) => {
    if (!validateMnemonic(mnemonic)) {
      throw new Error('Invalid seed phrase');
    }
    await createWallet(mnemonic);
  }, [createWallet]);

  const disconnect = useCallback(async () => {
    store.disconnect();
    await secureStorage.clearWalletAddress();
  }, []);

  const deleteWallet = useCallback(async () => {
    store.disconnect();
    store.setHasWallet(false);
    await Promise.all([
      secureStorage.clearWalletAddress(),
      secureStorage.setHasMnemonic(false),
      deleteMnemonic(),
    ]);
  }, []);

  const restoreConnection = useCallback(async () => {
    const [address, hasMnemonic] = await Promise.all([
      secureStorage.getWalletAddress(),
      secureStorage.getHasMnemonic(),
    ]);
    store.setHasWallet(hasMnemonic);
    if (address && hasMnemonic) {
      store.connect(address);
      await fetchBalances(address);
    }
  }, [fetchBalances]);

  const refreshBalance = useCallback(async () => {
    if (!store.address) return;
    await fetchBalances(store.address);
  }, [store.address, fetchBalances]);

  const buildAndSignPayment = useCallback(
    async (currency: Currency): Promise<{ txSignature: string; invoiceId: string; amount: number }> => {
      if (!store.address) throw new Error('Wallet not connected');

      // Check balance before building tx
      if (currency === 'SOL') {
        const bal = await getSolBalance(store.address);
        if (bal < 0.00002) throw new Error('Insufficient SOL balance. Send SOL to your wallet to continue.');
      } else if (currency === 'USDC') {
        const bal = await getTokenBalance(store.address, USDC_MINT);
        if (bal < 0.001) throw new Error('Insufficient USDC balance. Send USDC to your wallet to continue.');
      } else if (currency === 'BIOLLM') {
        const bal = await getTokenBalance(store.address, BIOLLM_MINT);
        if (bal < 1) throw new Error('Insufficient $BioLLM balance. Send $BioLLM to your wallet to continue.');
      } else {
        throw new Error('USD credits do not require on-chain payment');
      }

      const invoiceId = `biollm_${Date.now()}`;
      let amount: number;
      if (currency === 'SOL') {
        amount = 12000; // lamports (~$0.001 at ~$80/SOL)
      } else if (currency === 'USDC') {
        amount = 1000; // 0.001 USDC (6 decimals)
      } else {
        amount = 1000000; // 1 BIOLLM (6 decimals)
      }

      const params = { invoiceId, amount, currency, treasury: '', surge_multiplier: 1, requests_per_minute: 0 };
      const tx = await buildPaymentTransaction(store.address, params, currency);

      const mnemonic = await retrieveMnemonic();
      if (!mnemonic) throw new Error('Wallet data unavailable. Please re-import your seed phrase.');

      const signedTx = signTransaction(tx, mnemonic);
      const txSignature = await sendAndConfirmTransaction(signedTx);

      return { txSignature, invoiceId, amount };
    },
    [store.address],
  );

  const exportSeedPhrase = useCallback(async (): Promise<string> => {
    const mnemonic = await retrieveMnemonic();
    if (!mnemonic) throw new Error('Wallet data unavailable. Please re-import your seed phrase.');
    return mnemonic;
  }, []);

  return {
    ...store,
    generateMnemonic,
    validateMnemonic,
    getPublicKeyFromMnemonic,
    createWallet,
    importWallet,
    disconnect,
    deleteWallet,
    restoreConnection,
    refreshBalance,
    buildAndSignPayment,
    exportSeedPhrase,
    formatAddress,
  };
}
