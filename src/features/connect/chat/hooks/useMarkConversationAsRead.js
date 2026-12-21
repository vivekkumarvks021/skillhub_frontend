import { useEffect, useRef } from "react";

import { useDispatch, useSelector } from "react-redux";

import { usePageVisibility } from "@/hooks/usePageVisibility";

import { chatApi, getReceiptChangeTags } from "../services/chatApi";

import { selectIsChatConnected } from "../store/chatSlice";

import { emitSocketEvent } from "../utils/socketAck.utils";

const READ_DELAY = 300;

// ==================== Check Actual Page Visibility ====================

const isPageCurrentlyActive = () => {
  return document.visibilityState === "visible" && document.hasFocus();
};

// ==================== Find Latest Visible Incoming Message ====================

const getLatestVisibleMessage = (container, messages) => {
  if (!container || !messages.length) {
    return null;
  }

  const containerRect = container.getBoundingClientRect();

  const viewportTop = Math.max(containerRect.top + container.clientTop, 0);

  const viewportBottom = Math.min(
    containerRect.top + container.clientTop + container.clientHeight,
    window.innerHeight,
  );

  if (viewportBottom <= viewportTop) {
    return null;
  }

  const messageElements = new Map(
    Array.from(container.querySelectorAll("[data-message-id]")).map(
      (element) => [element.dataset.messageId, element],
    ),
  );

  // Search from newest to oldest
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index];

    // Only incoming, non-deleted messages
    if (!message?._id || message.isMine !== false || message.isDeleted) {
      continue;
    }

    const messageElement = messageElements.get(String(message._id));

    if (!messageElement) continue;

    const rect = messageElement.getBoundingClientRect();

    if (rect.height <= 0) continue;

    const visibleHeight = Math.max(
      0,
      Math.min(rect.bottom, viewportBottom) - Math.max(rect.top, viewportTop),
    );

    const requiredVisibleHeight =
      Math.min(rect.height, viewportBottom - viewportTop) * 0.5;

    // At least 50% of the message's viewable height
    if (visibleHeight >= requiredVisibleHeight) {
      return message;
    }
  }

  return null;
};

// ==================== Compare Message Position ====================

const isNewerMessage = (message, previousMessage) => {
  if (!previousMessage) return true;

  const currentTime = Date.parse(message.createdAt);

  const previousTime = Date.parse(previousMessage.createdAt);

  if (currentTime !== previousTime) {
    return currentTime > previousTime;
  }

  return String(message._id) > String(previousMessage._id);
};

// ==================== Mark Conversation As Read Hook ====================

export const useMarkConversationAsRead = (
  conversationId,
  { messages = [], scrollRef, enabled = true, membershipKey = "" } = {},
) => {
  const dispatch = useDispatch();

  // ==================== Connection And Visibility ====================

  const isConnected = useSelector(selectIsChatConnected);

  const isPageActive = usePageVisibility();

  // ==================== References ====================

  const readStateRef = useRef(null);

  // ==================== Reset Read State ====================

  useEffect(() => {
    const state = {
      lastReadMessage: null,
      isProcessing: false,
      isStopped: false,
    };

    readStateRef.current = state;

    return () => {
      state.isStopped = true;

      if (readStateRef.current === state) {
        readStateRef.current = null;
      }
    };
  }, [conversationId, membershipKey, enabled, isConnected]);

  // ==================== Read Receipt Lifecycle ====================

  useEffect(() => {
    if (
      !conversationId ||
      !enabled ||
      !isConnected ||
      !isPageActive ||
      !messages.length
    ) {
      return;
    }

    const container = scrollRef?.current;

    const state = readStateRef.current;

    if (!container || !state) return;

    let isCancelled = false;
    let readTimer = null;

    // ==================== Schedule Read Check ====================

    const scheduleReadCheck = () => {
      if (isCancelled || state.isStopped) return;

      if (readTimer) {
        clearTimeout(readTimer);
      }

      readTimer = setTimeout(() => {
        readTimer = null;

        markAsRead();
      }, READ_DELAY);
    };

    // ==================== Mark Visible History As Read ====================

    const markAsRead = async () => {
      if (isCancelled || state.isStopped || !isPageCurrentlyActive()) {
        return;
      }

      // Wait for previous read operation to complete
      if (state.isProcessing) {
        scheduleReadCheck();
        return;
      }

      const visibleMessage = getLatestVisibleMessage(container, messages);

      if (!visibleMessage) return;

      if (!isNewerMessage(visibleMessage, state.lastReadMessage)) {
        return;
      }

      state.isProcessing = true;

      let hasMore = true;
      let hasReceiptChanges = false;

      try {
        // Backend processes read receipts in batches
        while (hasMore) {
          if (isCancelled || state.isStopped || !isPageCurrentlyActive()) {
            return;
          }

          const response = await emitSocketEvent("conversation:read", {
            conversationId,
            upToMessageId: visibleMessage._id,
          });

          const result = response?.data ?? response;

          if (result?.newlyReadCount > 0 || result?.newlyDeliveredCount > 0) {
            hasReceiptChanges = true;
          }

          if (typeof result?.hasMore !== "boolean") {
            throw new Error("Invalid read receipt response");
          }

          hasMore = result.hasMore;

          // Protect against a loop without database progress
          if (hasMore && result.newlyReadCount === 0) {
            throw new Error("Read receipt update made no progress");
          }
        }

        if (!state.isStopped) {
          state.lastReadMessage = {
            _id: visibleMessage._id,
            createdAt: visibleMessage.createdAt,
          };
        }
      } catch (error) {
        if (!isCancelled && !state.isStopped) {
          console.error("Unable to mark conversation as read:", error);
        }
      } finally {
        state.isProcessing = false;

        // Refresh unread count and receipt-related queries
        if (hasReceiptChanges && !state.isStopped) {
          dispatch(
            chatApi.util.invalidateTags(getReceiptChangeTags(conversationId)),
          );
        }
      }
    };

    // ==================== Register Listeners ====================

    container.addEventListener("scroll", scheduleReadCheck, { passive: true });

    window.addEventListener("resize", scheduleReadCheck);

    // Observe changes in container/content dimensions
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleReadCheck)
        : null;

    resizeObserver?.observe(container);

    if (container.firstElementChild) {
      resizeObserver?.observe(container.firstElementChild);
    }

    // Initial read check
    scheduleReadCheck();

    // ==================== Cleanup ====================

    return () => {
      isCancelled = true;

      if (readTimer) {
        clearTimeout(readTimer);
      }

      container.removeEventListener("scroll", scheduleReadCheck);

      window.removeEventListener("resize", scheduleReadCheck);

      resizeObserver?.disconnect();
    };
  }, [
    conversationId,
    messages,
    scrollRef,
    enabled,
    isConnected,
    isPageActive,
    membershipKey,
    dispatch,
  ]);
};
