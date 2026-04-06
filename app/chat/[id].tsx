import React, { useEffect, useRef, useCallback, useState } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { colors, spacing } from '../../src/constants/theme';
import { useChat } from '../../src/hooks/useChat';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';
import { useBiometric } from '../../src/hooks/useBiometric';
import { ChatBubble } from '../../src/components/chat/ChatBubble';
import { MessageInput } from '../../src/components/chat/MessageInput';
import { CurrencySelector } from '../../src/components/payment/CurrencySelector';
import { PaymentSheet } from '../../src/components/payment/PaymentSheet';
import { QueueOverlay } from '../../src/components/chat/QueueOverlay';
import type { ChatMessage } from '../../src/constants/types';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chat = useChat();
  const wallet = useSolanaWallet();
  const biometric = useBiometric();
  const flatListRef = useRef<FlatList>(null);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [pendingMessage, setPendingMessage] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    if (id && id !== 'new') {
      chat.loadMessages(id);
    }
  }, [id]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (chat.messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chat.messages.length, chat.isStreaming]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!wallet.connected) return;

      // Check if wallet has balance
      if (wallet.balanceUsd >= 0.001) {
        // Has credit balance, send directly
        await chat.sendMessage(text);
      } else if (wallet.selectedCurrency !== 'USD') {
        // Need crypto payment
        setPendingMessage(text);
        setShowPaymentSheet(true);
      } else {
        // No balance and using USD - prompt to buy credits
        setPendingMessage(text);
        setShowPaymentSheet(true);
      }
    },
    [wallet.connected, wallet.balanceUsd, wallet.selectedCurrency, chat.sendMessage],
  );

  const handlePaymentConfirm = useCallback(async () => {
    if (!wallet.address) return;

    // Biometric check
    const authed = await biometric.authenticate('Authenticate payment');
    if (!authed) return;

    setPaymentLoading(true);
    try {
      // For crypto currencies, build and sign payment
      const payment = await wallet.buildAndSignPayment(wallet.selectedCurrency);
      if (payment) {
        await chat.sendMessage(pendingMessage, {
          txSignature: payment.txSignature,
          invoiceId: payment.invoiceId,
          currency: wallet.selectedCurrency,
          payAmount: payment.amount,
        });
      }
    } catch (err) {
      chat.setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setPaymentLoading(false);
      setShowPaymentSheet(false);
      setPendingMessage('');
    }
  }, [wallet, biometric, pendingMessage, chat]);

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessage }) => <ChatBubble message={item} />,
    [],
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <Stack.Screen
        options={{
          title: id === 'new' ? 'New Chat' : 'Chat',
          headerShown: true,
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
        }}
      />

      <FlatList
        ref={flatListRef}
        data={chat.messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
      />

      <QueueOverlay visible={chat.isStreaming} />

      {wallet.connected && wallet.selectedCurrency !== 'USD' && (
        <CurrencySelector
          selected={wallet.selectedCurrency}
          onSelect={wallet.setSelectedCurrency}
          disabled={chat.isStreaming}
          showUsd={wallet.balanceUsd > 0}
        />
      )}

      <MessageInput
        onSend={handleSend}
        disabled={!wallet.connected || chat.isStreaming}
        loading={chat.isStreaming}
        placeholder={
          !wallet.connected
            ? 'connect wallet to chat...'
            : chat.isStreaming
            ? 'neurons are thinking...'
            : 'ask the neurons...'
        }
      />

      <PaymentSheet
        visible={showPaymentSheet}
        onClose={() => {
          setShowPaymentSheet(false);
          setPendingMessage('');
        }}
        onConfirm={handlePaymentConfirm}
        currency={wallet.selectedCurrency}
        amount="0.001"
        loading={paymentLoading}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  messageList: {
    paddingVertical: spacing.md,
    flexGrow: 1,
  },
});
