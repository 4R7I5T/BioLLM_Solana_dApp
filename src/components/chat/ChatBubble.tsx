import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../constants/theme';
import type { ChatMessage } from '../../constants/types';
import { NeuralCard } from './NeuralCard';
import { StreamingText } from './StreamingText';

interface Props {
  message: ChatMessage;
}

export function ChatBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.botContainer]}>
      <View style={styles.header}>
        {!isUser && <View style={styles.botAvatar}><Text style={styles.avatarText}>B</Text></View>}
        <Text style={[styles.name, isUser && styles.userName]}>
          {isUser ? 'You' : 'BioLLM'}
        </Text>
      </View>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
        {message.isStreaming ? (
          <StreamingText text={message.content} />
        ) : (
          <Text style={[styles.messageText, isUser && styles.userText]}>
            {message.content}
          </Text>
        )}
      </View>
      {message.neuralData && (
        <NeuralCard data={message.neuralData} />
      )}
      {message.paymentLabel && (
        <Text style={styles.paymentLabel}>{message.paymentLabel}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  botContainer: {
    alignItems: 'flex-start',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  botAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.teal,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  avatarText: {
    color: colors.bg,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamilyBold,
  },
  name: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
  },
  userName: {
    marginRight: spacing.xs,
  },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  userBubble: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: borderRadius.sm,
  },
  botBubble: {
    backgroundColor: colors.surfaceElevated,
    borderBottomLeftRadius: borderRadius.sm,
  },
  messageText: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily,
    lineHeight: 22,
  },
  userText: {
    color: '#ffffff',
  },
  paymentLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    marginTop: spacing.xs,
  },
});
