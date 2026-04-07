export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: number;
  neuralData?: NeuralData;
  isStreaming?: boolean;
  paymentLabel?: string;
}

export interface NeuralData {
  channels: number[];
  intensities: number[];
  c_score: number;
  spikes: number;
  active_channels: number;
  total_channels: number;
  closure: number;
  lzc: number;
  rho: number;
  machine?: 'A' | 'B';
}

export interface Conversation {
  id: string;
  title: string;
  lastMessage?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PaymentConfig {
  treasury_wallet: string;
  sol_price_usd: number;
  cost_per_chat_usd: number;
  currencies: {
    SOL: { amount: number; base_amount: number; decimals: number };
    USDC: { amount: number; base_amount: number; decimals: number; mint: string };
    BIOLLM: { amount: number; decimals: number; mint: string; price_usd: number };
  };
  surge_multiplier: number;
  requests_per_minute: number;
}

export interface PaymentParams {
  invoiceId: string;
  amount: number;
  currency: string;
  treasury: string;
  surge_multiplier: number;
  requests_per_minute: number;
  mint?: string;
}

export interface WalletState {
  address: string | null;
  balanceUsd: number;
  balanceSol: number;
  balanceUsdc: number;
  balanceBiollm: number;
  connected: boolean;
  provider: 'embedded' | null;
  hasWallet: boolean;
}

export interface CultureStatus {
  machineA: MachineStatus;
  machineB: MachineStatus;
  crossStimActive: boolean;
}

export interface MachineStatus {
  id: string;
  connected: boolean;
  channelActivity: Record<number, number>;
  avgSpikes: number;
  cScore: number;
  responsiveChannels: number[];
  lastStimTime: number;
}

export interface SSEEvent {
  token?: string;
  neural?: NeuralData;
  rewritten?: string;
  done?: boolean;
  balance_usd?: number;
  error?: string;
  refunded?: boolean;
}

export interface IAPProduct {
  productId: string;
  title: string;
  price: string;
  priceAmount: number;
  credits: number;
  currency: string;
}

export const IAP_PRODUCTS = {
  credits_099: { id: 'com.biollm.credits.099', usd: 0.99, credits: 0.69 },
  credits_499: { id: 'com.biollm.credits.499', usd: 4.99, credits: 3.49 },
  credits_999: { id: 'com.biollm.credits.999', usd: 9.99, credits: 6.99 },
  credits_2499: { id: 'com.biollm.credits.2499', usd: 24.99, credits: 17.49 },
} as const;
