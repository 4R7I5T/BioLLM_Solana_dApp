import { Platform } from 'react-native';
import { api } from './api';

// IAP product IDs
export const IAP_PRODUCT_IDS = [
  'com.biollm.credits.099',
  'com.biollm.credits.499',
  'com.biollm.credits.999',
  'com.biollm.credits.2499',
];

// Credit amounts after 30% platform cut
export const IAP_CREDIT_MAP: Record<string, { usd: number; credits: number }> = {
  'com.biollm.credits.099': { usd: 0.99, credits: 0.69 },
  'com.biollm.credits.499': { usd: 4.99, credits: 3.49 },
  'com.biollm.credits.999': { usd: 9.99, credits: 6.99 },
  'com.biollm.credits.2499': { usd: 24.99, credits: 17.49 },
};

type IAPProduct = {
  productId: string;
  title: string;
  description: string;
  price: string;
  localizedPrice: string;
  currency: string;
};

type IAPPurchase = {
  productId: string;
  transactionId: string;
  transactionReceipt: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let iapModule: any = null;

/**
 * Lazy-load react-native-iap (only works on device, not Expo Go).
 */
async function getIAP(): Promise<any> {
  if (!iapModule) {
    try {
      iapModule = await import('react-native-iap');
    } catch {
      throw new Error('IAP not available in this environment');
    }
  }
  return iapModule;
}

/**
 * Initialize IAP connection.
 */
export async function initializeIAP(): Promise<void> {
  const RNIap = await getIAP();
  await RNIap.initConnection();
}

/**
 * Get available products.
 */
export async function getProducts(): Promise<IAPProduct[]> {
  const RNIap = await getIAP();
  const products = await RNIap.getProducts({ skus: IAP_PRODUCT_IDS });
  return (products as any[]).map((p: any) => ({
    productId: p.productId,
    title: p.title,
    description: p.description ?? '',
    price: p.price,
    localizedPrice: p.localizedPrice,
    currency: p.currency,
  }));
}

/**
 * Request a purchase.
 */
export async function requestPurchase(productId: string): Promise<IAPPurchase | null> {
  const RNIap = await getIAP();

  try {
    const result = await RNIap.requestPurchase({ skus: [productId] });
    // result can be a single purchase or array
    const purchase = Array.isArray(result) ? result[0] : result;
    if (!purchase) return null;

    // On Android, acknowledge the purchase
    if (Platform.OS === 'android' && purchase.purchaseToken) {
      await RNIap.acknowledgePurchaseAndroid(purchase.purchaseToken);
    }

    return {
      productId: purchase.productId,
      transactionId: purchase.transactionId ?? purchase.purchaseToken ?? '',
      transactionReceipt: purchase.transactionReceipt ?? '',
    };
  } catch (err: unknown) {
    const error = err as { code?: string; message?: string };
    if (error.code === 'E_USER_CANCELLED') return null;
    throw err;
  }
}

/**
 * Validate receipt with backend and credit wallet.
 */
export async function validateAndCredit(
  wallet: string,
  purchase: IAPPurchase,
): Promise<{ balanceUsd: number; credited: number }> {
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  const result = await api.validateIAPReceipt({
    wallet,
    platform: platform as 'ios' | 'android',
    productId: purchase.productId,
    transactionId: purchase.transactionId,
    receipt: purchase.transactionReceipt,
  });
  return result;
}

/**
 * Full purchase flow: buy + validate + credit.
 */
export async function purchaseCredits(
  wallet: string,
  productId: string,
): Promise<{ balanceUsd: number; credited: number } | null> {
  const purchase = await requestPurchase(productId);
  if (!purchase) return null; // User cancelled
  return validateAndCredit(wallet, purchase);
}

/**
 * Cleanup IAP connection.
 */
export async function endIAPConnection(): Promise<void> {
  try {
    const RNIap = await getIAP();
    await RNIap.endConnection();
  } catch {
    // Ignore cleanup errors
  }
}
