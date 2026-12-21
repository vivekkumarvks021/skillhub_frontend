import { useEffect, useRef, useCallback } from "react";

import { useSelector } from "react-redux";

import { selectIsChatConnected } from "../store/chatSlice";

import { emitSocketEvent } from "../utils/socketAck.utils";

import { MESSAGE_RECEIPT_STATUS } from "../constants/chat.constants";

const RECEIPT_BATCH_SIZE = 50;

const MAX_RETRIES = 3;

const RETRY_DELAY = 1000;

// ==================== Flush Delivery Queue ====================

const flushDeliveryQueue = async (state, conversationId) => {
  if (
    state.isStopped ||
    state.isProcessing ||
    state.isPaused ||
    state.retryTimer ||
    !state.pendingIds.size
  ) {
    return;
  }

  state.isProcessing = true;

  try {
    while (!state.isStopped && state.pendingIds.size) {
      // Backend supports maximum 50 message IDs
      const messageIds = Array.from(state.pendingIds).slice(
        0,
        RECEIPT_BATCH_SIZE,
      );

      try {
        // ==================== Send Delivered ACK ====================

        await emitSocketEvent("receipt:update", {
          conversationId,
          messageIds,
          status: MESSAGE_RECEIPT_STATUS.DELIVERED,
        });

        if (state.isStopped) return;

        // Mark successful batch as acknowledged locally
        messageIds.forEach((messageId) => {
          state.pendingIds.delete(messageId);

          state.acknowledgedIds.add(messageId);
        });

        state.retryCount = 0;
      } catch (error) {
        if (state.isStopped) return;

        const statusCode = error?.statusCode ?? error?.status;

        // Do not repeatedly retry authorization/validation errors
        if ([400, 401, 403, 404].includes(statusCode)) {
          state.isPaused = true;

          return;
        }

        // Stop automatic retry after maximum attempts
        if (state.retryCount >= MAX_RETRIES) {
          state.isPaused = true;

          return;
        }

        state.retryCount += 1;

        // Exponential backoff
        const retryDelay = RETRY_DELAY * 2 ** (state.retryCount - 1);

        // Respect server-provided rate-limit delay
        const retryAfterMs = Number(
          error?.data?.retryAfterMs || error?.retryAfterMs || 0,
        );

        const delay = Math.max(
          retryDelay,
          Number.isFinite(retryAfterMs)
            ? Math.min(retryAfterMs, 2147483647)
            : 0,
        );

        state.retryTimer = setTimeout(() => {
          state.retryTimer = null;

          flushDeliveryQueue(state, conversationId);
        }, delay);

        return;
      }
    }
  } finally {
    state.isProcessing = false;
  }
};

// ==================== Message Receipts Hook ====================

export const useMessageReceipts = (
  conversationId,
  { messages = [], enabled = true, membershipKey = "" } = {},
) => {
  // ==================== Redux State ====================

  const isConnected = useSelector(selectIsChatConnected);

  // ==================== References ====================

  const deliveryStateRef = useRef(null);

  // ==================== Initialize Delivery State ====================

  useEffect(() => {
    if (!conversationId || !enabled || !isConnected) {
      deliveryStateRef.current = null;

      return;
    }

    const state = {
      pendingIds: new Set(),

      acknowledgedIds: new Set(),

      isProcessing: false,

      isStopped: false,

      isPaused: false,

      retryCount: 0,

      retryTimer: null,
    };

    deliveryStateRef.current = state;

    // Cleanup when conversation changes or socket disconnects
    return () => {
      state.isStopped = true;

      if (state.retryTimer) {
        clearTimeout(state.retryTimer);

        state.retryTimer = null;
      }

      if (deliveryStateRef.current === state) {
        deliveryStateRef.current = null;
      }
    };
  }, [conversationId, enabled, isConnected, membershipKey]);

  // ==================== Queue Incoming Messages ====================

  useEffect(() => {
    if (!conversationId || !enabled || !isConnected) {
      return;
    }

    const state = deliveryStateRef.current;

    if (!state || state.isStopped) return;

    messages.forEach((message) => {
      // Skip own messages and deleted messages
      if (!message?._id || message.isMine !== false || message.isDeleted) {
        return;
      }

      const messageId = String(message._id);

      // Skip previously acknowledged messages
      if (state.acknowledgedIds.has(messageId)) {
        return;
      }

      // Set automatically prevents duplicate IDs
      state.pendingIds.add(messageId);
    });

    // Process pending delivery receipts
    flushDeliveryQueue(state, conversationId);
  }, [conversationId, messages, enabled, isConnected, membershipKey]);

  // ==================== Retry Pending Deliveries ====================

  const retryDelivered = useCallback(() => {
    const state = deliveryStateRef.current;

    if (!state || state.isStopped || state.isProcessing || state.retryTimer) {
      return;
    }

    state.isPaused = false;

    state.retryCount = 0;

    flushDeliveryQueue(state, conversationId);
  }, [conversationId]);

  // ==================== Return ====================

  return {
    retryDelivered,
  };
};
