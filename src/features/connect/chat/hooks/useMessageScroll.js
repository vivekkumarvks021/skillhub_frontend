import { useRef, useState, useCallback, useLayoutEffect } from "react";

const SCROLL_THRESHOLD = 80;

// ==================== Message Scroll Hook ====================

export const useMessageScroll = ({
  conversationId,
  messages = [],
  isReady = false,
}) => {
  // ==================== References ====================

  const scrollRef = useRef(null);

  const isNearBottomRef = useRef(true);

  const previousStateRef = useRef(null);

  const scrollAnchorRef = useRef(null);

  // ==================== Local State ====================

  const [hasNewMessages, setHasNewMessages] = useState(false);

  // ==================== Check Scroll Position ====================

  const checkIsNearBottom = useCallback((element) => {
    if (!element) return true;

    const distanceFromBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight;

    return distanceFromBottom <= SCROLL_THRESHOLD;
  }, []);

  // ==================== Capture Visible Message Anchor ====================

  const captureScrollAnchor = useCallback((element) => {
    if (!element) return;

    const containerTop =
      element.getBoundingClientRect().top + element.clientTop;

    const containerBottom = containerTop + element.clientHeight;

    const messageElements = element.querySelectorAll("[data-message-id]");

    scrollAnchorRef.current = null;

    for (const messageElement of messageElements) {
      const rect = messageElement.getBoundingClientRect();

      const isVisible =
        rect.bottom > containerTop && rect.top < containerBottom;

      if (isVisible) {
        scrollAnchorRef.current = {
          messageId: messageElement.dataset.messageId,

          offset: rect.top - containerTop,
        };

        break;
      }
    }
  }, []);

  // ==================== Restore Visible Message Anchor ====================

  const restoreScrollAnchor = useCallback((element) => {
    const anchor = scrollAnchorRef.current;

    if (!element || !anchor) return false;

    const messageElements = element.querySelectorAll("[data-message-id]");

    const anchorElement = Array.from(messageElements).find(
      (messageElement) => messageElement.dataset.messageId === anchor.messageId,
    );

    if (!anchorElement) return false;

    const containerTop =
      element.getBoundingClientRect().top + element.clientTop;

    const currentOffset =
      anchorElement.getBoundingClientRect().top - containerTop;

    const offsetDifference = currentOffset - anchor.offset;

    element.scrollTop += offsetDifference;

    return true;
  }, []);

  // ==================== Scroll To Bottom ====================

  const scrollToBottom = useCallback(() => {
    const element = scrollRef.current;

    if (!element) return;

    element.scrollTop = element.scrollHeight;

    isNearBottomRef.current = true;

    setHasNewMessages(false);

    captureScrollAnchor(element);
  }, [captureScrollAnchor]);

  // ==================== Handle User Scroll ====================

  const handleScroll = useCallback(
    (event) => {
      const element = event.currentTarget;

      const isNearBottom = checkIsNearBottom(element);

      isNearBottomRef.current = isNearBottom;

      // Remember currently visible message
      captureScrollAnchor(element);

      // Update previous scroll measurements
      if (previousStateRef.current?.element === element) {
        previousStateRef.current.scrollTop = element.scrollTop;

        previousStateRef.current.scrollHeight = element.scrollHeight;
      }

      // User reached latest messages
      if (isNearBottom) {
        setHasNewMessages(false);
      }
    },
    [checkIsNearBottom, captureScrollAnchor],
  );

  // ==================== Message Scroll Lifecycle ====================

  useLayoutEffect(() => {
    const element = scrollRef.current;

    // Reset state when conversation changes
    if (
      previousStateRef.current &&
      previousStateRef.current.conversationId !== conversationId
    ) {
      previousStateRef.current = null;

      scrollAnchorRef.current = null;

      isNearBottomRef.current = true;

      setHasNewMessages(false);
    }

    // Wait until message history is ready
    if (!isReady || !element) return;

    const firstMessageId = messages[0]?._id || null;

    const lastMessage = messages[messages.length - 1];

    const lastMessageId = lastMessage?._id || null;

    const previousState = previousStateRef.current;

    // ==================== Initial Scroll ====================

    const shouldInitialize =
      !previousState ||
      previousState.conversationId !== conversationId ||
      previousState.element !== element;

    if (shouldInitialize) {
      scrollToBottom();
    } else {
      // ==================== Detect Message Changes ====================

      const hasLatestMessageChanged =
        Boolean(lastMessageId) && lastMessageId !== previousState.lastMessageId;

      const hasOlderMessagesPrepended =
        Boolean(previousState.firstMessageId) &&
        firstMessageId !== previousState.firstMessageId &&
        messages.some(
          (message) => message._id === previousState.firstMessageId,
        );

      const hasLayoutChanged =
        previousState.messages !== messages ||
        previousState.scrollHeight !== element.scrollHeight;

      const wasNearBottom = isNearBottomRef.current;

      const isOwnMessage = lastMessage?.isMine === true;

      // ==================== New Message Auto Scroll ====================

      if (hasLatestMessageChanged && (isOwnMessage || wasNearBottom)) {
        scrollToBottom();
      }

      // ==================== Preserve Scroll Position ====================
      else if (
        hasOlderMessagesPrepended ||
        (!wasNearBottom && hasLayoutChanged)
      ) {
        const restored = restoreScrollAnchor(element);

        // Fallback when the original anchor is unavailable
        if (!restored && hasOlderMessagesPrepended) {
          const heightDifference =
            element.scrollHeight - previousState.scrollHeight;

          element.scrollTop = previousState.scrollTop + heightDifference;
        }

        // Incoming message while reading older messages
        if (hasLatestMessageChanged) {
          setHasNewMessages(true);
        }
      }

      // ==================== Keep Bottom Position ====================
      else if (wasNearBottom && hasLayoutChanged) {
        scrollToBottom();
      }
    }

    // ==================== Save Latest Scroll Information ====================

    isNearBottomRef.current = checkIsNearBottom(element);

    captureScrollAnchor(element);

    previousStateRef.current = {
      conversationId,
      firstMessageId,
      lastMessageId,
      messages,
      element,
      scrollHeight: element.scrollHeight,
      scrollTop: element.scrollTop,
    };
  });

  // ==================== Return ====================

  return {
    scrollRef,
    handleScroll,
    scrollToBottom,
    hasNewMessages,
  };
};
