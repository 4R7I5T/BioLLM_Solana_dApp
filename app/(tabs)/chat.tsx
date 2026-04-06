import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useChat } from '../../src/hooks/useChat';
import { useWalletStore } from '../../src/store/walletStore';
import type { Conversation } from '../../src/constants/types';

export default function ChatListScreen() {
  const { conversations, loadConversations, startNewChat, deleteConversation } = useChat();
  const wallet = useWalletStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    if (wallet.connected) {
      loadConversations();
    }
  }, [wallet.connected]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadConversations();
    setRefreshing(false);
  }, [loadConversations]);

  const handleNewChat = useCallback(() => {
    startNewChat();
    router.push('/chat/new');
  }, [startNewChat]);

  const handleOpenChat = useCallback((conv: Conversation) => {
    router.push(`/chat/${conv.id}`);
  }, []);

  if (!wallet.connected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="chatbubble-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Connect Wallet to Chat</Text>
          <Text style={styles.emptySubtitle}>
            Connect your Solana wallet or buy credits to start chatting with biological neurons
          </Text>
          <TouchableOpacity
            style={styles.connectButton}
            onPress={() => router.push('/(tabs)/wallet')}
          >
            <Text style={styles.connectButtonText}>Connect Wallet</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderConversation = ({ item }: { item: Conversation }) => {
    const timeAgo = getTimeAgo(item.updatedAt);
    return (
      <TouchableOpacity
        style={styles.convItem}
        onPress={() => handleOpenChat(item)}
        onLongPress={() => {
          // TODO: Show context menu (rename, delete)
        }}
      >
        <View style={styles.convIcon}>
          <Ionicons name="chatbubble" size={18} color={colors.teal} />
        </View>
        <View style={styles.convContent}>
          <Text style={styles.convTitle} numberOfLines={1}>{item.title}</Text>
          {item.lastMessage && (
            <Text style={styles.convPreview} numberOfLines={1}>{item.lastMessage}</Text>
          )}
        </View>
        <Text style={styles.convTime}>{timeAgo}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chats</Text>
        <View style={styles.headerRight}>
          <Text style={styles.balance}>${wallet.balanceUsd.toFixed(3)}</Text>
        </View>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderConversation}
        contentContainerStyle={conversations.length === 0 ? styles.emptyList : styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.teal}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptySubtitle}>Start a new chat with BioLLM</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleNewChat}>
        <Ionicons name="add" size={28} color={colors.bg} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function getTimeAgo(timestamp: number): string {
  const now = Date.now() / 1000;
  const diff = now - timestamp;
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  balance: {
    color: colors.teal,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  list: {
    paddingHorizontal: spacing.md,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
  },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceElevated,
    gap: spacing.md,
  },
  convIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.tealGlow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  convContent: {
    flex: 1,
  },
  convTitle: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  convPreview: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily ?? 'monospace',
    marginTop: 2,
  },
  convTime: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily ?? 'monospace',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.xl,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily ?? 'monospace',
    textAlign: 'center',
  },
  connectButton: {
    backgroundColor: colors.teal,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    marginTop: spacing.lg,
  },
  connectButtonText: {
    color: colors.bg,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamilyBold ?? 'monospace',
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.teal,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: colors.teal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
