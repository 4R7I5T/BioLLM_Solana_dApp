import React, { useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';

const biollmIcon = require('../../assets/icon.png');
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useChat } from '../../src/hooks/useChat';
import { useWalletStore } from '../../src/store/walletStore';
import type { Conversation } from '../../src/constants/types';

export default function ChatListScreen() {
  const { conversations, loadConversations, startNewChat, deleteConversation } = useChat();
  const wallet = useWalletStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useFocusEffect(
    useCallback(() => {
      if (wallet.connected) {
        loadConversations();
      }
    }, [wallet.connected, loadConversations]),
  );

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

  const handleDelete = useCallback((conv: Conversation) => {
    Alert.alert(
      'Delete Chat',
      'This will permanently delete this conversation and all messages. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteConversation(conv.id);
          },
        },
      ],
    );
  }, [deleteConversation]);

  const renderRightActions = useCallback((conv: Conversation) => {
    return (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => handleDelete(conv)}
      >
        <Ionicons name="trash-outline" size={22} color="#fff" />
        <Text style={styles.deleteActionText}>Delete</Text>
      </TouchableOpacity>
    );
  }, [handleDelete]);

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
      <Swipeable
        renderRightActions={() => renderRightActions(item)}
        overshootRight={false}
        friction={2}
      >
        <TouchableOpacity
          style={styles.convItem}
          onPress={() => handleOpenChat(item)}
          activeOpacity={0.7}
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
      </Swipeable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chats</Text>
        <View style={styles.headerRight}>
          <Text style={styles.balance}>{wallet.balanceSol.toFixed(4)} SOL</Text>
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
            <Image source={biollmIcon} style={styles.emptyLogo} />
            <Text style={styles.emptyTitle}>BioLLM</Text>
            <Text style={styles.emptySubtitle}>Human Neurons x AI</Text>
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

function SuggestionChip({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.suggestionChip} onPress={onPress}>
      <Text style={styles.suggestionText}>{text}</Text>
      <Ionicons name="arrow-forward" size={14} color={colors.textMuted} />
    </TouchableOpacity>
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
  deleteAction: {
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  deleteActionText: {
    color: '#fff',
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamilyBold,
  },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceElevated,
    gap: spacing.md,
    backgroundColor: colors.bg,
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
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  emptyLogo: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    opacity: 1,
    tintColor: '#e0e0e0',
    marginBottom: 0,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 36,
    fontFamily: typography.fontFamilyBold,
    textAlign: 'center',
    letterSpacing: -1,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  suggestions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  suggestionText: {
    color: colors.text,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    flex: 1,
    marginRight: spacing.sm,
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
    bottom: spacing.xxxl,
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
