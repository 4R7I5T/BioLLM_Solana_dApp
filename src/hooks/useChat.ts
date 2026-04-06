import { useCallback, useRef } from 'react';
import { useChatStore } from '../store/chatStore';
import { useWalletStore } from '../store/walletStore';
import { api } from '../services/api';
import { createChatStream } from '../services/sse';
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
      console.error('Failed to load conversations:', err);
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
      } catch (err) {
        console.error('Failed to load messages:', err);
      }
    },
    [wallet.address],
  );

  const sendMessage = useCallback(
    async (
      text: string,
      options?: {
        txSignature?: string;
        invoiceId?: string;
        currency?: string;
        payAmount?: number;
      },
    ) => {
      if (!wallet.address) return;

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

        // Send chat request
        const response = await api.sendChatMessage({
          wallet: wallet.address,
          message: text,
          txSignature: options?.txSignature,
          invoiceId: options?.invoiceId,
          currency: options?.currency,
          payAmount: options?.payAmount,
          sessionId: store.currentConversationId ?? undefined,
          stream: true,
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
          throw new Error(errData.error ?? `Request failed: ${response.status}`);
        }

        let fullText = '';
        let neuralData: NeuralData | undefined;

        streamControllerRef.current = createChatStream(response, {
          onToken: (token) => {
            fullText += token;
            store.updateLastMessage(fullText);
          },
          onNeural: (neural) => {
            if (neural) {
              neuralData = neural;
            }
          },
          onRewritten: (text) => {
            fullText = text;
            store.updateLastMessage(text);
          },
          onDone: (balanceUsd) => {
            store.setStreaming(false);
            // Update the last message with final state
            const msgs = useChatStore.getState().messages;
            if (msgs.length > 0) {
              const lastMsg = msgs[msgs.length - 1];
              const updated = { ...lastMsg, isStreaming: false, neuralData };
              store.setMessages([...msgs.slice(0, -1), updated]);
            }
            if (balanceUsd !== undefined) {
              wallet.setBalanceUsd(balanceUsd);
            }
            // Save bot response
            if (wallet.address) {
              api.saveMessage({
                wallet: wallet.address,
                conversationId: store.currentConversationId ?? undefined,
                role: 'bot',
                content: fullText,
              }).catch(() => {});
            }
          },
          onError: (error, refunded) => {
            store.setStreaming(false);
            store.setError(error);
            if (refunded) {
              // Balance was refunded, refresh it
              if (wallet.address) {
                api.getWalletBalance(wallet.address)
                  .then((data) => wallet.setBalanceUsd(data.balance_usd))
                  .catch(() => {});
              }
            }
          },
        });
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
