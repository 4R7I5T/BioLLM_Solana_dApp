import { ENDPOINTS, SSE_TIMEOUT_MS } from '../constants/api';

const MOBILE_HEADERS = {
  'Content-Type': 'application/json',
  'X-BioLLM-App': 'mobile-v1',
};

class ApiService {
  private mobileApiKey: string | null = null;

  setApiKey(key: string) {
    this.mobileApiKey = key;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = { ...MOBILE_HEADERS };
    if (this.mobileApiKey) {
      headers['X-BioLLM-App-Key'] = this.mobileApiKey;
    }
    return headers;
  }

  async getPaymentConfig() {
    const res = await fetch(ENDPOINTS.chatConfig, { headers: this.getHeaders() });
    if (!res.ok) throw new Error(`Payment config failed: ${res.status}`);
    return res.json();
  }

  async buildPayment(wallet: string, currency: string) {
    const res = await fetch(ENDPOINTS.chatBuildPayment, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ wallet, currency }),
    });
    if (!res.ok) throw new Error(`Build payment failed: ${res.status}`);
    return res.json();
  }

  async sendChatMessage(params: {
    wallet: string;
    message: string;
    txSignature?: string;
    invoiceId?: string;
    currency?: string;
    payAmount?: number;
    sessionId?: string;
    stream?: boolean;
  }) {
    const body: Record<string, unknown> = {
      wallet: params.wallet,
      message: params.message,
      stream: params.stream ?? true,
    };
    if (params.txSignature) body.tx_signature = params.txSignature;
    if (params.invoiceId) body.invoice_id = params.invoiceId;
    if (params.currency) body.currency = params.currency;
    if (params.payAmount) body.pay_amount = params.payAmount;
    if (params.sessionId) body.session_id = params.sessionId;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SSE_TIMEOUT_MS);

    try {
      const res = await fetch(ENDPOINTS.chatWallet, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      return res;
    } catch (err) {
      clearTimeout(timeout);
      throw err;
    }
  }

  async getConversations(wallet: string) {
    const res = await fetch(`${ENDPOINTS.chatsList}?wallet=${encodeURIComponent(wallet)}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`List chats failed: ${res.status}`);
    return res.json();
  }

  async getConversation(conversationId: string, wallet: string) {
    const params = new URLSearchParams({ id: conversationId, wallet });
    const res = await fetch(`${ENDPOINTS.chatsConversation}?${params}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Get conversation failed: ${res.status}`);
    return res.json();
  }

  async saveMessage(params: {
    wallet: string;
    conversationId?: string;
    role: string;
    content: string;
    title?: string;
  }) {
    const res = await fetch(ENDPOINTS.chatsSave, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        wallet: params.wallet,
        conv_id: params.conversationId,
        role: params.role,
        content: params.content,
        title: params.title,
      }),
    });
    if (!res.ok) throw new Error(`Save message failed: ${res.status}`);
    return res.json();
  }

  async deleteConversation(conversationId: string, wallet: string) {
    const res = await fetch(ENDPOINTS.chatsDelete, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ id: conversationId, wallet }),
    });
    if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
    return res.json();
  }

  async renameConversation(conversationId: string, wallet: string, title: string) {
    const res = await fetch(ENDPOINTS.chatsRename, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ id: conversationId, wallet, title }),
    });
    if (!res.ok) throw new Error(`Rename failed: ${res.status}`);
    return res.json();
  }

  async getNeuralStatus() {
    const res = await fetch(ENDPOINTS.neural, { headers: this.getHeaders() });
    if (!res.ok) throw new Error(`Neural status failed: ${res.status}`);
    return res.json();
  }

  async getCultureStatus() {
    const res = await fetch(ENDPOINTS.culture, { headers: this.getHeaders() });
    if (!res.ok) throw new Error(`Culture status failed: ${res.status}`);
    return res.json();
  }

  async getWalletBalance(wallet: string) {
    const res = await fetch(`${ENDPOINTS.walletBalance}?wallet=${encodeURIComponent(wallet)}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Balance failed: ${res.status}`);
    return res.json();
  }

  async validateIAPReceipt(params: {
    wallet: string;
    platform: 'ios' | 'android';
    productId: string;
    transactionId: string;
    receipt: string;
  }) {
    const res = await fetch(ENDPOINTS.iapValidate, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error(`IAP validation failed: ${res.status}`);
    return res.json();
  }

  async registerPushToken(wallet: string, token: string, platform: string) {
    const res = await fetch(ENDPOINTS.notificationsRegister, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ wallet, token, platform }),
    });
    if (!res.ok) throw new Error(`Push registration failed: ${res.status}`);
    return res.json();
  }
}

export const api = new ApiService();
