import { create } from 'zustand';
import type { ChatMessage, Conversation } from '../constants/types';

interface ChatState {
  conversations: Conversation[];
  currentConversationId: string | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingText: string;
  error: string | null;

  setConversations: (convs: Conversation[]) => void;
  setCurrentConversation: (id: string | null) => void;
  setMessages: (msgs: ChatMessage[]) => void;
  addMessage: (msg: ChatMessage) => void;
  updateLastMessage: (content: string) => void;
  setStreaming: (streaming: boolean) => void;
  appendStreamingText: (token: string) => void;
  resetStreamingText: () => void;
  setError: (error: string | null) => void;
  clear: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  currentConversationId: null,
  messages: [],
  isStreaming: false,
  streamingText: '',
  error: null,

  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (id) => set({ currentConversationId: id }),
  setMessages: (messages) => set({ messages }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  updateLastMessage: (content) =>
    set((state) => {
      const msgs = [...state.messages];
      if (msgs.length > 0) {
        msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content };
      }
      return { messages: msgs };
    }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  appendStreamingText: (token) =>
    set((state) => ({ streamingText: state.streamingText + token })),
  resetStreamingText: () => set({ streamingText: '' }),
  setError: (error) => set({ error }),
  clear: () =>
    set({
      conversations: [],
      currentConversationId: null,
      messages: [],
      isStreaming: false,
      streamingText: '',
      error: null,
    }),
}));
