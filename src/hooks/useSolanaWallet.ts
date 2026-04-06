import { useCallback } from 'react';
import { Linking, Platform } from 'react-native';
import { useWalletStore } from '../store/walletStore';
import { secureStorage } from '../services/secureStorage';
import { api } from '../services/api';
import { buildPaymentTransaction, sendAndConfirmTransaction, getSolBalance, formatAddress } from '../services/solana';
import type { Currency } from '../constants/solana';
import type { PaymentParams } from '../constants/types';

export function useSolanaWallet() {
  const store = useWalletStore();

  const connectPhantom = useCallback(async () => {
    store.setLoading(true);
    try {
      // Deep link to Phantom for wallet connect
      const url = `https://phantom.app/ul/v1/connect?app_url=${encodeURIComponent('https://biollm.com')}&redirect_link=${encodeURIComponent('biollm://wallet-connect')}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        // Phantom not installed - open store
        const storeUrl = Platform.select({
          ios: 'https://apps.apple.com/app/phantom-solana-wallet/id1598432977',
          android: 'https://play.google.com/store/apps/details?id=app.phantom',
          default: 'https://phantom.app',
        });
        if (storeUrl) await Linking.openURL(storeUrl);
      }
    } catch (err) {
      console.error('Phantom connect error:', err);
    } finally {
      store.setLoading(false);
    }
  }, []);

  const connectSolflare = useCallback(async () => {
    store.setLoading(true);
    try {
      const url = `https://solflare.com/ul/v1/connect?app_url=${encodeURIComponent('https://biollm.com')}&redirect_link=${encodeURIComponent('biollm://wallet-connect')}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        const storeUrl = Platform.select({
          ios: 'https://apps.apple.com/app/solflare-solana-wallet/id1580902717',
          android: 'https://play.google.com/store/apps/details?id=com.solflare.mobile',
          default: 'https://solflare.com',
        });
        if (storeUrl) await Linking.openURL(storeUrl);
      }
    } catch (err) {
      console.error('Solflare connect error:', err);
    } finally {
      store.setLoading(false);
    }
  }, []);

  const handleWalletConnect = useCallback(
    async (address: string, provider: 'phantom' | 'solflare') => {
      store.connect(address, provider);
      await secureStorage.setWalletAddress(address);
      await secureStorage.setWalletProvider(provider);

      // Fetch balances
      try {
        const [solBalance, walletData] = await Promise.all([
          getSolBalance(address),
          api.getWalletBalance(address).catch(() => ({ balance_usd: 0 })),
        ]);
        store.setBalanceSol(solBalance);
        store.setBalanceUsd(walletData.balance_usd ?? 0);
      } catch (err) {
        console.error('Balance fetch error:', err);
      }
    },
    [],
  );

  const disconnect = useCallback(async () => {
    store.disconnect();
    await secureStorage.clearWalletAddress();
  }, []);

  const restoreConnection = useCallback(async () => {
    const address = await secureStorage.getWalletAddress();
    const provider = await secureStorage.getWalletProvider();
    if (address && provider) {
      await handleWalletConnect(address, provider as 'phantom' | 'solflare');
    }
  }, [handleWalletConnect]);

  const refreshBalance = useCallback(async () => {
    if (!store.address) return;
    try {
      const [solBalance, walletData] = await Promise.all([
        getSolBalance(store.address),
        api.getWalletBalance(store.address).catch(() => ({ balance_usd: 0 })),
      ]);
      store.setBalanceSol(solBalance);
      store.setBalanceUsd(walletData.balance_usd ?? 0);
    } catch (err) {
      console.error('Balance refresh error:', err);
    }
  }, [store.address]);

  const buildAndSignPayment = useCallback(
    async (currency: Currency): Promise<{ txSignature: string; invoiceId: string; amount: number } | null> => {
      if (!store.address) throw new Error('Wallet not connected');

      // Get payment params from server
      const params: PaymentParams = await api.buildPayment(store.address, currency);

      // Build the transaction
      const tx = await buildPaymentTransaction(store.address, params, currency);

      // Deep link to wallet for signing
      const serializedTx = tx.serialize({
        requireAllSignatures: false,
        verifySignatures: false,
      });
      const encodedTx = Buffer.from(serializedTx).toString('base64');

      const walletUrl = store.provider === 'phantom'
        ? `https://phantom.app/ul/v1/signAndSendTransaction?transaction=${encodeURIComponent(encodedTx)}&redirect_link=${encodeURIComponent('biollm://payment-complete')}`
        : `https://solflare.com/ul/v1/signAndSendTransaction?transaction=${encodeURIComponent(encodedTx)}&redirect_link=${encodeURIComponent('biollm://payment-complete')}`;

      await Linking.openURL(walletUrl);

      return {
        txSignature: '', // Will be filled by deep link callback
        invoiceId: params.invoiceId,
        amount: params.amount,
      };
    },
    [store.address, store.provider],
  );

  return {
    ...store,
    connectPhantom,
    connectSolflare,
    handleWalletConnect,
    disconnect,
    restoreConnection,
    refreshBalance,
    buildAndSignPayment,
    formatAddress,
  };
}
