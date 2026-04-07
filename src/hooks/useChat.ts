import { useCallback, useRef } from 'react';
import { useChatStore } from '../store/chatStore';
import { useWalletStore } from '../store/walletStore';
import { api } from '../services/api';
import { buildPaymentTransaction, sendAndConfirmTransaction } from '../services/solana';
import { retrieveMnemonic, signTransaction } from '../services/walletKeyService';
import type { ChatMessage, NeuralData } from '../constants/types';

export function useChat() {
  const store = useChatStore();
  const wallet = useWalletStore();
  const streamControllerRef = useRef<AbortController | null>(null);

  const loadConversations = useCallback(async () => {
    if (!wallet.address) return;
    try {
      const data = await api.getConversations(wallet.address);
      store.setConversations(
        (data.conversations ?? []).map((c: Record<string, unknown>) => ({
          id: c.id as string,
          title: (c.title as string) ?? 'New Chat',
          lastMessage: c.last_message as string | undefined,
          createdAt: c.created_at as number,
          updatedAt: c.updated_at as number,
        })),
      );
    } catch (err) {
      console.warn('loadConversations:', err);
    }
  }, [wallet.address]);

  const loadMessages = useCallback(
    async (conversationId: string) => {
      if (!wallet.address) return;
      try {
        store.setCurrentConversation(conversationId);
        const data = await api.getConversation(conversationId, wallet.address);
        store.setMessages(
          (data.messages ?? []).map((m: Record<string, unknown>) => ({
            id: String(m.id),
            role: m.role as 'user' | 'bot',
            content: m.content as string,
            timestamp: m.timestamp as number,
          })),
        );
      } catch {
        // Server may be unavailable — start fresh
        store.setCurrentConversation(null);
      }
    },
    [wallet.address],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (!wallet.address) return;

      // Use free message if available
      const currentFree = useWalletStore.getState().freeMessages;
      if (currentFree > 0) {
        wallet.useFreeMessage();
      }
      // If no free messages, caller is responsible for payment before calling sendMessage

      const userMsg: ChatMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: Date.now() / 1000,
      };
      store.addMessage(userMsg);

      // Create placeholder bot message
      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        role: 'bot',
        content: '',
        timestamp: Date.now() / 1000,
        isStreaming: true,
      };
      store.addMessage(botMsg);
      store.setStreaming(true);
      store.resetStreamingText();

      try {
        // Save user message
        try {
          const saveResult = await api.saveMessage({
            wallet: wallet.address,
            conversationId: store.currentConversationId ?? undefined,
            role: 'user',
            content: text,
            title: text.slice(0, 50),
          });
          if (!store.currentConversationId && saveResult.conv_id) {
            store.setCurrentConversation(saveResult.conv_id);
          }
        } catch {}

        // Build messages array with history for context
        const history = useChatStore.getState().messages;
        const chatMessages = history
          .filter((m) => !m.isStreaming && m.content)
          .map((m) => ({
            role: m.role === 'bot' ? 'assistant' : 'user',
            content: m.content,
          }));

        // Send chat request to LLM endpoint (non-streaming for Expo Go compatibility)
        const response = await api.sendChatMessage({
          messages: chatMessages,
          stream: false,
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
          throw new Error(errData.error ?? `Request failed: ${response.status}`);
        }

        const json = await response.json();
        const content = json.choices?.[0]?.message?.content ?? '';
        store.updateLastMessage(content);

        // Fetch live neural state to attach to the response
        let neuralData: NeuralData | undefined;
        try {
          const neural = await api.getNeuralStatus();
          const state = neural.latest_state;
          if (state) {
            const channelPairs: number[][] = state.channel_activity ?? [];
            neuralData = {
              channels: channelPairs.map((p: number[]) => p[0]),
              intensities: channelPairs.map((p: number[]) => Math.min(1, (p[1] ?? 0) / 15)),
              c_score: state.cscore ?? 0,
              spikes: state.total_spikes ?? 0,
              active_channels: state.active_channels ?? 0,
              total_channels: 59,
              closure: state.closure ?? 0,
              lzc: state.lzc ?? 0,
              rho: state.rho ?? 0,
              machine: 'A',
            };
          }
        } catch {}

        store.setStreaming(false);
        const msgs = useChatStore.getState().messages;
        if (msgs.length > 0) {
          const lastMsg = msgs[msgs.length - 1];
          store.setMessages([...msgs.slice(0, -1), { ...lastMsg, isStreaming: false, neuralData }]);
        }

        // Save bot response
        if (content && wallet.address) {
          api.saveMessage({
            wallet: wallet.address,
            conversationId: store.currentConversationId ?? undefined,
            role: 'bot',
            content,
          }).catch(() => {});
        }
      } catch (err) {
        store.setStreaming(false);
        store.setError(err instanceof Error ? err.message : 'Failed to send message');
      }
    },
    [wallet.address, store.currentConversationId],
  );

  const cancelStream = useCallback(() => {
    streamControllerRef.current?.abort();
    store.setStreaming(false);
  }, []);

  const deleteConversation = useCallback(
    async (conversationId: string) => {
      if (!wallet.address) return;
      await api.deleteConversation(conversationId, wallet.address);
      await loadConversations();
    },
    [wallet.address, loadConversations],
  );

  const renameConversation = useCallback(
    async (conversationId: string, title: string) => {
      if (!wallet.address) return;
      await api.renameConversation(conversationId, wallet.address, title);
      await loadConversations();
    },
    [wallet.address, loadConversations],
  );

  const startNewChat = useCallback(() => {
    store.setCurrentConversation(null);
    store.setMessages([]);
    store.resetStreamingText();
    store.setError(null);
  }, []);

  return {
    ...store,
    loadConversations,
    loadMessages,
    sendMessage,
    cancelStream,
    deleteConversation,
    renameConversation,
    startNewChat,
  };
}
