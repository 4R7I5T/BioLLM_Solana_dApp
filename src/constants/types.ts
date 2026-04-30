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
  brain?: BrainSnapshot;
}

export interface BrainSnapshot {
  total_neurons?: number;
  total_synapses?: number;
  total_spikes?: number;
  active_regions?: string;
  dominant_region?: string;
  timestep?: number;
  regions?: Record<string, BrainRegionActivity>;
  consciousness_metrics?: BrainConsciousnessMetrics;
  modulators?: BrainModulators;
}

export interface BrainRegionActivity {
  spikes?: number;
  neurons?: number;
  firing_rate?: number;
}

export interface BrainConsciousnessMetrics {
  cscore?: number;
  lzc?: number;
  criticality?: number;
  closure?: number;
  ignition?: number;
  pred_error?: number;
  self_model?: number;
}

export interface BrainModulators {
  norepinephrine?: number;
  dopamine?: number;
  serotonin?: number;
  acetylcholine?: number;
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
