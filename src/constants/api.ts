import Constants from 'expo-constants';

const DEFAULT_BIOLLM_API_URL = 'https://api.biollm.com';
const extra = Constants.expoConfig?.extra as
  | {
      biollmApiUrl?: string;
      biollmApiKey?: string;
      llmBaseUrl?: string;
      llmApiKey?: string;
    }
  | undefined;

const normalizeBaseUrl = (value?: string) => (value || DEFAULT_BIOLLM_API_URL).replace(/\/+$/, '');

export const API_BASE_URL = normalizeBaseUrl(extra?.biollmApiUrl ?? extra?.llmBaseUrl);
export const BIOLLM_API_URL = API_BASE_URL;
export const BIOLLM_API_KEY = extra?.biollmApiKey ?? extra?.llmApiKey ?? '';
export const LLM_BASE_URL = BIOLLM_API_URL;
export const LLM_API_KEY = BIOLLM_API_KEY;
export const CHAT_API_URL = `${API_BASE_URL}/api/v1/chat`;
export const NEURAL_API_URL = `${API_BASE_URL}/api/neural`;
export const CULTURE_API_URL = `${API_BASE_URL}/api/culture`;
export const CHATS_API_URL = `${API_BASE_URL}/chats`;

export const ENDPOINTS = {
  // Chat
  chatConfig: `${CHAT_API_URL}/config`,
  chatBuildPayment: `${CHAT_API_URL}/build-payment`,
  chatWallet: `${CHAT_API_URL}/wallet`,

  // Chat History (port 3005 proxied through Caddy)
  chatsList: `${CHATS_API_URL}/list`,
  chatsConversation: `${CHATS_API_URL}/conversation`,
  chatsSave: `${CHATS_API_URL}/save`,
  chatsDelete: `${CHATS_API_URL}/delete`,
  chatsRename: `${CHATS_API_URL}/rename`,
  chatsDeleteAll: `${CHATS_API_URL}/delete-all`,
  chatsDeleteMessage: `${CHATS_API_URL}/delete-message`,

  // Neural
  neural: NEURAL_API_URL,
  culture: CULTURE_API_URL,

  // Mobile-specific
  iapValidate: `${API_BASE_URL}/api/v1/iap/validate`,
  notificationsRegister: `${API_BASE_URL}/api/v1/notifications/register`,
  walletBalance: `${API_BASE_URL}/api/v1/wallet/balance`,
  solRpc: `${API_BASE_URL}/api/sol-rpc`,
} as const;

export const CHAT_COST_USD = 0.001;
export const MAX_MESSAGE_LENGTH = 4000;
export const SSE_TIMEOUT_MS = 120_000;
export const CULTURE_POLL_INTERVAL_MS = 5_000;
export const NEURAL_POLL_INTERVAL_MS = 3_000;
