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

  // ==================== Local State ====================

  const [hasNewMessages, setHasNewMessages] = useState(false);

  // ==================== Check Scroll Position ====================

  const checkIsNearBottom = useCallback((element) => {
    if (!element) return true;

    const distanceFromBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight;

    return distanceFromBottom <= SCROLL_THRESHOLD;
  }, []);

  // ==================== Scroll To Bottom ====================

  const scrollToBottom = useCallback(() => {
    const element = scrollRef.current;

    if (!element) return;

    element.scrollTop = element.scrollHeight;

    isNearBottomRef.current = true;

    setHasNewMessages(false);
  }, []);

  // ==================== Handle User Scroll ====================

  const handleScroll = useCallback(
    (event) => {
      const element = event.currentTarget;

      const isNearBottom = checkIsNearBottom(element);

      isNearBottomRef.current = isNearBottom;

      // User has reached the latest messages
      if (isNearBottom) {
        setHasNewMessages(false);
      }
    },
    [checkIsNearBottom],
  );

  // ==================== Message Scroll Lifecycle ====================

  useLayoutEffect(() => {
    const element = scrollRef.current;

    const previousState = previousStateRef.current;

    // Reset state when conversation changes
    if (previousState && previousState.conversationId !== conversationId) {
      previousStateRef.current = null;

      isNearBottomRef.current = true;

      setHasNewMessages(false);
    }

    // Wait until message history is ready
    if (!isReady || !element) return;

    const lastMessage = messages[messages.length - 1];

    const lastMessageId = lastMessage?._id || null;

    const currentState = previousStateRef.current;

    // ==================== Initial Scroll ====================

    const shouldInitialize =
      !currentState ||
      currentState.conversationId !== conversationId ||
      currentState.element !== element;

    if (shouldInitialize) {
      scrollToBottom();

      previousStateRef.current = {
        conversationId,
        lastMessageId,
        element,
      };

      return;
    }

    // ==================== Detect New Message ====================

    const hasLatestMessageChanged =
      lastMessageId && lastMessageId !== currentState.lastMessageId;

    if (hasLatestMessageChanged) {
      const isOwnMessage = lastMessage.isMine === true;

      if (isOwnMessage || isNearBottomRef.current) {
        // Scroll for own messages or when already near bottom
        scrollToBottom();
      } else {
        // Preserve position while reading previous messages
        setHasNewMessages(true);
      }
    } else if (isNearBottomRef.current && !checkIsNearBottom(element)) {
      // Keep bottom position when existing content changes height
      scrollToBottom();
    }

    // ==================== Save Previous State ====================

    previousStateRef.current = {
      conversationId,
      lastMessageId,
      element,
    };
  }, [conversationId, messages, isReady, scrollToBottom, checkIsNearBottom]);

  // ==================== Return ====================

  return {
    scrollRef,
    handleScroll,
    scrollToBottom,
    hasNewMessages,
  };
};
