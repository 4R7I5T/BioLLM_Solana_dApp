import type { SSEEvent } from '../constants/types';
import { SSE_TIMEOUT_MS } from '../constants/api';

export type SSECallback = (event: SSEEvent) => void;

/**
 * Parse SSE stream from a fetch Response.
 * React Native (Hermes) supports ReadableStream on fetch responses.
 * Falls back to text() for environments without streaming.
 */
export async function parseSSEStream(
  response: Response,
  onEvent: SSECallback,
  signal?: AbortSignal,
): Promise<void> {
  if (!response.body) {
    // Fallback: read entire body
    const text = await response.text();
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data: ')) {
        try {
          const data = JSON.parse(trimmed.slice(6));
          onEvent(data);
        } catch {
          // Skip malformed lines
        }
      }
    }
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      if (signal?.aborted) {
        reader.cancel();
        break;
      }

      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      // Keep the last (potentially incomplete) line in buffer
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;

        try {
          const data: SSEEvent = JSON.parse(trimmed.slice(6));
          onEvent(data);

          // Stop processing if done or error
          if (data.done || data.error) {
            reader.cancel();
            return;
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }

    // Process any remaining buffer
    if (buffer.trim().startsWith('data: ')) {
      try {
        const data: SSEEvent = JSON.parse(buffer.trim().slice(6));
        onEvent(data);
      } catch {
        // Skip
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * High-level chat stream helper.
 * Returns an abort function.
 */
export function createChatStream(
  response: Response,
  callbacks: {
    onToken: (token: string) => void;
    onNeural: (neural: SSEEvent['neural']) => void;
    onRewritten: (text: string) => void;
    onDone: (balanceUsd?: number) => void;
    onError: (error: string, refunded?: boolean) => void;
  },
): AbortController {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
    callbacks.onError('Stream timeout', false);
  }, SSE_TIMEOUT_MS);

  parseSSEStream(
    response,
    (event) => {
      if (event.token) {
        callbacks.onToken(event.token);
      }
      if (event.neural) {
        callbacks.onNeural(event.neural);
      }
      if (event.rewritten) {
        callbacks.onRewritten(event.rewritten);
      }
      if (event.done) {
        clearTimeout(timeout);
        callbacks.onDone(event.balance_usd);
      }
      if (event.error) {
        clearTimeout(timeout);
        callbacks.onError(event.error, event.refunded);
      }
    },
    controller.signal,
  ).catch((err) => {
    clearTimeout(timeout);
    if (err.name !== 'AbortError') {
      callbacks.onError(err.message || 'Stream failed', false);
    }
  });

  return controller;
}
