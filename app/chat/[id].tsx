import React, { useEffect, useRef, useCallback, useState } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Modal, Linking } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useWalletStore } from '../../src/store/walletStore';
import { useTxStore } from '../../src/store/txStore';
import { CURRENCY_LABELS } from '../../src/constants/solana';

const biollmIcon = require('../../assets/icon.png');
import { useChat } from '../../src/hooks/useChat';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';
import { ChatBubble } from '../../src/components/chat/ChatBubble';
import { MessageInput } from '../../src/components/chat/MessageInput';
import type { ChatMessage } from '../../src/constants/types';

type SheetState = 'hidden' | 'confirm' | 'signing' | 'success' | 'error';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chat = useChat();
  const wallet = useSolanaWallet();
  const txStore = useTxStore();
  const flatListRef = useRef<FlatList>(null);
  const [pendingMessage, setPendingMessage] = useState('');
  const [sheetState, setSheetState] = useState<SheetState>('hidden');
  const [txResult, setTxResult] = useState<{ signature: string; amount: number } | null>(null);
  const [txError, setTxError] = useState('');
  const slideAnim = useSharedValue(0);

  const showSheet = useCallback((state: SheetState) => {
    setSheetState(state);
    slideAnim.value = withSpring(1, { damping: 20, stiffness: 200 });
  }, []);

  const hideSheet = useCallback(() => {
    setSheetState('hidden');
    setTxResult(null);
    setTxError('');
  }, []);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - slideAnim.value) * 400 }],
    opacity: slideAnim.value,
  }));

  useEffect(() => {
    if (id && id !== 'new') {
      chat.loadMessages(id);
    }
  }, [id]);

  useEffect(() => {
    if (chat.messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 150);
    }
  }, [chat.messages]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!wallet.connected) return;
      const freeLeft = useWalletStore.getState().freeMessages;
      if (freeLeft > 0) {
        await chat.sendMessage(text);
      } else if (useWalletStore.getState().autoPay) {
        // Auto-pay: sign and send silently
        try {
          await wallet.buildAndSignPayment(wallet.selectedCurrency);
          await chat.sendMessage(text);
          wallet.refreshBalance();
        } catch (err: any) {
          chat.setError(err?.message ?? 'Auto-pay failed. Check your balance.');
        }
      } else {
        setPendingMessage(text);
        showSheet('confirm');
      }
    },
    [wallet.connected, wallet.selectedCurrency, chat.sendMessage, showSheet],
  );

  const handlePayAndSend = useCallback(async () => {
    setSheetState('signing');
    try {
      const result = await wallet.buildAndSignPayment(wallet.selectedCurrency);
      if (result) {
        txStore.addTx({
          signature: result.txSignature,
          currency: wallet.selectedCurrency,
          amount: result.amount,
          timestamp: Date.now(),
          status: 'sent',
        });
        setTxResult({ signature: result.txSignature, amount: result.amount });
        setSheetState('success');
        // Send the message
        await chat.sendMessage(pendingMessage);
        setPendingMessage('');
        // Refresh balances
        wallet.refreshBalance();
      }
    } catch (err: any) {
      setTxError(err?.message ?? 'Transaction failed');
      setSheetState('error');
    }
  }, [wallet, pendingMessage, chat.sendMessage, txStore]);

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessage }) => <ChatBubble message={item} />,
    [],
  );

  const currencyLabel = CURRENCY_LABELS[wallet.selectedCurrency] ?? wallet.selectedCurrency;
  const shortSig = txResult?.signature ? `${txResult.signature.slice(0, 8)}...${txResult.signature.slice(-8)}` : '';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={Platform.select({ ios: 90, default: 100 })}
    >
      <Stack.Screen
        options={{
          title: id === 'new' ? 'New Chat' : 'Chat',
          headerShown: true,
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerRight: () => (
            wallet.freeMessages > 0 ? (
              <View style={styles.headerBadge}>
                <Ionicons name="chatbubble-outline" size={14} color={colors.teal} />
                <Text style={[styles.headerBadgeText, { color: colors.teal }]}>{wallet.freeMessages} free</Text>
              </View>
            ) : (
              <View style={styles.headerBadge}>
                <Ionicons name="wallet-outline" size={14} color={colors.warning} />
                <Text style={[styles.headerBadgeText, { color: colors.warning }]}>{currencyLabel}</Text>
              </View>
            )
          ),
        }}
      />

      <FlatList
        ref={flatListRef}
        data={chat.messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={[styles.messageList, chat.messages.length === 0 && styles.messageListEmpty]}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Image source={biollmIcon} style={styles.emptyLogo} />
            <Text style={styles.emptyTitle}>BioLLM</Text>
            <Text style={styles.emptySubtitle}>Human Neurons x AI</Text>
            <View style={styles.suggestions}>
              {['What are you?', 'How does the neural culture work?', 'What is consciousness?', 'Tell me about the MEA'].map((q) => (
                <TouchableOpacity key={q} style={styles.suggestionChip} onPress={() => handleSend(q)}>
                  <Text style={styles.suggestionText} numberOfLines={1}>{q}</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
      />

      {/* Payment bottom sheet modal */}
      <Modal visible={sheetState !== 'hidden'} transparent animationType="slide">
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={sheetState === 'success' || sheetState === 'error' ? hideSheet : undefined}>
          <View style={styles.sheet}>
            {/* Handle bar */}
            <View style={styles.sheetHandle} />

            {sheetState === 'confirm' && (
              <>
                <View style={styles.sheetHeader}>
                  <View style={styles.sheetIconCircle}>
                    <Ionicons name="wallet-outline" size={24} color={colors.teal} />
                  </View>
                  <Text style={styles.sheetTitle}>Payment Required</Text>
                  <Text style={styles.sheetDesc}>
                    Your 5 free messages are used. Sign a transaction to continue.
                  </Text>
                </View>
                <View style={styles.sheetDetails}>
                  <View style={styles.sheetDetailRow}>
                    <Text style={styles.sheetDetailLabel}>Cost</Text>
                    <Text style={styles.sheetDetailValue}>$0.001</Text>
                  </View>
                  <View style={styles.sheetDetailRow}>
                    <Text style={styles.sheetDetailLabel}>Pay with</Text>
                    <Text style={[styles.sheetDetailValue, { color: colors.teal }]}>{currencyLabel}</Text>
                  </View>
                </View>
                <View style={styles.sheetActions}>
                  <TouchableOpacity style={styles.sheetCancel} onPress={() => { hideSheet(); setPendingMessage(''); }}>
                    <Text style={styles.sheetCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.sheetConfirm} onPress={handlePayAndSend}>
                    <Ionicons name="shield-checkmark" size={18} color={colors.bg} />
                    <Text style={styles.sheetConfirmText}>Sign & Send</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {sheetState === 'signing' && (
              <View style={styles.sheetCenter}>
                <View style={styles.sheetSpinner}>
                  <Ionicons name="sync-outline" size={32} color={colors.teal} />
                </View>
                <Text style={styles.sheetTitle}>Signing Transaction</Text>
                <Text style={styles.sheetDesc}>Authenticating and submitting to Solana...</Text>
              </View>
            )}

            {sheetState === 'success' && (
              <>
                <View style={styles.sheetCenter}>
                  <View style={[styles.sheetIconCircle, { backgroundColor: colors.tealGlow }]}>
                    <Ionicons name="checkmark-circle" size={32} color={colors.teal} />
                  </View>
                  <Text style={styles.sheetTitle}>Transaction Sent</Text>
                </View>
                <View style={styles.sheetDetails}>
                  <View style={styles.sheetDetailRow}>
                    <Text style={styles.sheetDetailLabel}>Signature</Text>
                    <TouchableOpacity onPress={() => {
                      if (txResult?.signature) {
                        Linking.openURL(`https://solscan.io/tx/${txResult.signature}`);
                      }
                    }}>
                      <Text style={[styles.sheetDetailValue, { color: colors.teal }]}>{shortSig} ↗</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.sheetDetailRow}>
                    <Text style={styles.sheetDetailLabel}>Amount</Text>
                    <Text style={styles.sheetDetailValue}>${(0.001).toFixed(4)}</Text>
                  </View>
                  <View style={styles.sheetDetailRow}>
                    <Text style={styles.sheetDetailLabel}>Currency</Text>
                    <Text style={styles.sheetDetailValue}>{currencyLabel}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.sheetDoneBtn} onPress={hideSheet}>
                  <Text style={styles.sheetConfirmText}>Done</Text>
                </TouchableOpacity>
              </>
            )}

            {sheetState === 'error' && (
              <>
                <View style={styles.sheetCenter}>
                  <View style={[styles.sheetIconCircle, { backgroundColor: 'rgba(255,68,68,0.15)' }]}>
                    <Ionicons name="close-circle" size={32} color={colors.error} />
                  </View>
                  <Text style={styles.sheetTitle}>Payment Failed</Text>
                  <Text style={styles.sheetDesc}>{txError}</Text>
                </View>
                <View style={styles.sheetActions}>
                  <TouchableOpacity style={styles.sheetCancel} onPress={() => { hideSheet(); setPendingMessage(''); }}>
                    <Text style={styles.sheetCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.sheetConfirm} onPress={() => setSheetState('confirm')}>
                    <Ionicons name="refresh" size={18} color={colors.bg} />
                    <Text style={styles.sheetConfirmText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      <MessageInput
        onSend={handleSend}
        disabled={!wallet.connected || chat.isStreaming || sheetState !== 'hidden'}
        loading={chat.isStreaming}
        placeholder={
          !wallet.connected
            ? 'connect wallet to chat...'
            : chat.isStreaming
            ? 'neurons are thinking...'
            : wallet.freeMessages > 0
            ? `ask the neurons... (${wallet.freeMessages} free)`
            : 'ask the neurons...'
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.tealGlow, borderRadius: borderRadius.full,
    paddingVertical: 4, paddingHorizontal: spacing.md,
  },
  headerBadgeText: { fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold },
  messageList: { paddingVertical: spacing.md, flexGrow: 1 },
  messageListEmpty: { justifyContent: 'center' },
  emptyChat: { alignItems: 'center', paddingHorizontal: spacing.lg, gap: spacing.xs },
  emptyLogo: { width: 120, height: 120, resizeMode: 'contain', tintColor: '#e0e0e0' },
  emptyTitle: { color: colors.text, fontSize: 36, fontFamily: typography.fontFamilyBold, letterSpacing: -1 },
  emptySubtitle: { color: colors.textSecondary, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, marginBottom: spacing.md },
  suggestions: { alignSelf: 'stretch', gap: spacing.sm },
  suggestionChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: borderRadius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg,
    borderWidth: 1, borderColor: colors.surfaceElevated,
  },
  suggestionText: { color: colors.text, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, flex: 1, marginRight: spacing.sm },

  // Bottom sheet
  backdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing.xl, paddingBottom: 40, gap: spacing.lg,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: colors.surfaceHighlight,
    alignSelf: 'center', marginBottom: spacing.sm,
  },
  sheetHeader: { alignItems: 'center', gap: spacing.sm },
  sheetCenter: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  sheetIconCircle: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surfaceElevated,
    justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm,
  },
  sheetSpinner: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.tealGlow,
    justifyContent: 'center', alignItems: 'center',
  },
  sheetTitle: { color: colors.text, fontSize: typography.sizes.xl, fontFamily: typography.fontFamilyBold, textAlign: 'center' },
  sheetDesc: { color: colors.textSecondary, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, textAlign: 'center', lineHeight: 20 },
  sheetDetails: {
    backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.md, padding: spacing.lg, gap: spacing.md,
  },
  sheetDetailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetDetailLabel: { color: colors.textMuted, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily },
  sheetDetailValue: { color: colors.text, fontSize: typography.sizes.sm, fontFamily: typography.fontFamilyBold },
  sheetActions: { flexDirection: 'row', gap: spacing.md },
  sheetCancel: {
    flex: 1, backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.md,
    paddingVertical: spacing.lg, alignItems: 'center',
  },
  sheetCancelText: { color: colors.textSecondary, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  sheetConfirm: {
    flex: 2, flexDirection: 'row', backgroundColor: colors.teal, borderRadius: borderRadius.md,
    paddingVertical: spacing.lg, alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
  },
  sheetConfirmText: { color: colors.bg, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  sheetDoneBtn: {
    backgroundColor: colors.teal, borderRadius: borderRadius.md,
    paddingVertical: spacing.lg, alignItems: 'center', justifyContent: 'center',
  },
});
