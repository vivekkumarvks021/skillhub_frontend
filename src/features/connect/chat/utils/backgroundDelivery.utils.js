import { emitSocketEvent } from "./socketAck.utils";

import { MESSAGE_RECEIPT_STATUS } from "../constants/chat.constants";

const BATCH_SIZE = 50;

const BATCH_DELAY = 100;

const MAX_RETRIES = 3;

// ==================== Validate Object ID ====================

const isValidId = (id) => {
  return typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
};

// ==================== Create Background Delivery Queue ====================

export const createBackgroundDeliveryQueue = () => {
  let sessionState = null;

  // ==================== Schedule Queue Processing ====================

  const schedule = (state, delay = BATCH_DELAY) => {
    if (
      state.isStopped ||
      state.isProcessing ||
      state.timer ||
      !state.pending.size
    ) {
      return;
    }

    state.timer = setTimeout(() => {
      state.timer = null;

      flush(state);
    }, delay);
  };

  // ==================== Remove Processed Messages ====================

  const removeBatch = (state, conversationId, messageIds) => {
    const pendingIds = state.pending.get(conversationId);

    if (!pendingIds) return;

    messageIds.forEach((messageId) => {
      pendingIds.delete(messageId);
    });

    if (!pendingIds.size) {
      state.pending.delete(conversationId);
    }
  };

  // ==================== Process Pending Receipts ====================

  const flush = async (state) => {
    if (state.isStopped || state.isProcessing || !state.pending.size) {
      return;
    }

    state.isProcessing = true;

    let nextDelay = BATCH_DELAY;

    const [conversationId, pendingIds] = state.pending.entries().next().value;

    const messageIds = Array.from(pendingIds).slice(0, BATCH_SIZE);

    try {
      // Send delivered acknowledgment
      await emitSocketEvent("receipt:update", {
        conversationId,
        messageIds,
        status: MESSAGE_RECEIPT_STATUS.DELIVERED,
      });

      if (state.isStopped) return;

      removeBatch(state, conversationId, messageIds);

      state.retryCount = 0;
    } catch (error) {
      if (state.isStopped) return;

      const statusCode = error?.statusCode ?? error?.status;

      const isPermanentError = [400, 401, 403, 404].includes(statusCode);

      if (isPermanentError || state.retryCount >= MAX_RETRIES) {
        // Do not endlessly retry rejected batches
        removeBatch(state, conversationId, messageIds);

        state.retryCount = 0;
      } else {
        state.retryCount += 1;

        const retryDelay = 1000 * 2 ** (state.retryCount - 1);

        const retryAfterMs = Number(
          error?.data?.retryAfterMs || error?.retryAfterMs || 0,
        );

        nextDelay = Math.max(
          retryDelay,
          Number.isFinite(retryAfterMs)
            ? Math.min(retryAfterMs, 2147483647)
            : 0,
        );
      }
    } finally {
      state.isProcessing = false;

      // Process remaining batches
      if (!state.isStopped) {
        schedule(state, nextDelay);
      }
    }
  };

  // ==================== Stop Current Session ====================

  const stop = () => {
    if (!sessionState) return;

    sessionState.isStopped = true;

    if (sessionState.timer) {
      clearTimeout(sessionState.timer);
    }

    sessionState.pending.clear();

    sessionState = null;
  };

  // ==================== Start Authenticated Session ====================

  const start = (userId) => {
    stop();

    if (!isValidId(userId)) return;

    sessionState = {
      userId: userId.toLowerCase(),

      pending: new Map(),

      timer: null,

      isProcessing: false,

      isStopped: false,

      retryCount: 0,
    };
  };

  // ==================== Queue Incoming Message ====================

  const enqueue = (payload) => {
    const state = sessionState;

    if (!state || state.isStopped) return;

    const { conversationId, messageId, message } = payload || {};

    if (
      !isValidId(conversationId) ||
      !isValidId(messageId) ||
      !message ||
      message.isDeleted
    ) {
      return;
    }

    const senderId = String(message.sender || "").toLowerCase();

    if (!isValidId(senderId)) return;

    // Ignore messages sent by the current user
    // including messages received on their other tabs
    if (senderId === state.userId) {
      return;
    }

    const normalizedConversationId = conversationId.toLowerCase();

    // Create queue for conversation
    if (!state.pending.has(normalizedConversationId)) {
      state.pending.set(normalizedConversationId, new Set());
    }

    // Prevent duplicate pending message IDs
    state.pending.get(normalizedConversationId).add(messageId.toLowerCase());

    schedule(state);
  };

  // ==================== Return ====================

  return {
    start,
    stop,
    enqueue,
  };
};
