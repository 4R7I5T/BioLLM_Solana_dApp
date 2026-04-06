import { useState, useCallback, useEffect } from 'react';
import { Platform } from 'react-native';
import {
  initializeIAP,
  getProducts,
  purchaseCredits,
  endIAPConnection,
  IAP_CREDIT_MAP,
} from '../services/iap';
import { useWalletStore } from '../store/walletStore';

interface IAPProductDisplay {
  productId: string;
  title: string;
  price: string;
  credits: number;
  description: string;
}

export function useIAP() {
  const [products, setProducts] = useState<IAPProductDisplay[]>([]);
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wallet = useWalletStore();

  const initialize = useCallback(async () => {
    if (Platform.OS === 'web') return; // IAP not available on web
    setLoading(true);
    try {
      await initializeIAP();
      const iapProducts = await getProducts();
      setProducts(
        iapProducts.map((p) => ({
          productId: p.productId,
          title: p.title,
          price: p.localizedPrice,
          credits: IAP_CREDIT_MAP[p.productId]?.credits ?? 0,
          description: `${IAP_CREDIT_MAP[p.productId]?.credits.toFixed(2) ?? '0'} USD credits`,
        })),
      );
    } catch (err) {
      console.error('IAP init failed:', err);
      setError('In-app purchases not available');
    } finally {
      setLoading(false);
    }
  }, []);

  const purchase = useCallback(
    async (productId: string) => {
      if (!wallet.address) {
        setError('Connect wallet first');
        return false;
      }
      setPurchasing(true);
      setError(null);
      try {
        const result = await purchaseCredits(wallet.address, productId);
        if (result) {
          wallet.setBalanceUsd(result.balanceUsd);
          return true;
        }
        return false; // User cancelled
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Purchase failed');
        return false;
      } finally {
        setPurchasing(false);
      }
    },
    [wallet.address],
  );

  useEffect(() => {
    return () => {
      endIAPConnection();
    };
  }, []);

  return {
    products,
    loading,
    purchasing,
    error,
    initialize,
    purchase,
  };
}
