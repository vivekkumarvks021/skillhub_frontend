import { useEffect, useRef, useCallback } from "react";

import { emitSocketEvent } from "../utils/socketAck.utils";

// ==================== Typing Configuration ====================

const TYPING_HEARTBEAT_INTERVAL = 2000;

const TYPING_IDLE_TIMEOUT = 3000;

const ACK_TIMEOUT = 3000;

// ==================== Emit Typing Event ====================

const emitTypingEvent = (eventName, conversationId) => {
  if (!conversationId) return;

  emitSocketEvent(
    eventName,
    {
      conversationId,
    },
    {
      timeoutMs: ACK_TIMEOUT,
    },
  ).catch(() => {
    // Typing events are temporary.
    // Failure should not affect actual messaging.
  });
};

// ==================== Stop Typing Session ====================

const stopTypingSession = (state, conversationId) => {
  if (!state) return;

  if (state.idleTimer) {
    clearTimeout(state.idleTimer);

    state.idleTimer = null;
  }

  if (state.heartbeatTimer) {
    clearInterval(state.heartbeatTimer);

    state.heartbeatTimer = null;
  }

  if (!state.isTyping) return;

  state.isTyping = false;

  emitTypingEvent("typing:stop", conversationId);
};

// ==================== Typing Emitter Hook ====================

export const useTypingEmitter = (conversationId, { enabled = true } = {}) => {
  const typingStateRef = useRef(null);

  // ==================== Initialize Typing State ====================

  useEffect(() => {
    if (!conversationId || !enabled) {
      typingStateRef.current = null;

      return;
    }

    const state = {
      isTyping: false,

      idleTimer: null,

      heartbeatTimer: null,
    };

    typingStateRef.current = state;

    // Stop typing when browser loses focus
    const handleBlur = () => {
      stopTypingSession(state, conversationId);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") {
        stopTypingSession(state, conversationId);
      }
    };

    window.addEventListener("blur", handleBlur);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // ==================== Cleanup ====================

    return () => {
      stopTypingSession(state, conversationId);

      window.removeEventListener("blur", handleBlur);

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (typingStateRef.current === state) {
        typingStateRef.current = null;
      }
    };
  }, [conversationId, enabled]);

  // ==================== Notify Typing ====================

  const notifyTyping = useCallback(
    (content) => {
      const state = typingStateRef.current;

      if (!enabled || !conversationId || !state) {
        return;
      }

      // Empty input or inactive browser
      if (
        typeof content !== "string" ||
        !content.trim() ||
        document.visibilityState !== "visible" ||
        !document.hasFocus()
      ) {
        stopTypingSession(state, conversationId);

        return;
      }

      // ==================== Start Typing ====================

      if (!state.isTyping) {
        state.isTyping = true;

        emitTypingEvent("typing:start", conversationId);

        // Keep typing status alive
        state.heartbeatTimer = setInterval(() => {
          if (!state.isTyping) return;

          emitTypingEvent("typing:start", conversationId);
        }, TYPING_HEARTBEAT_INTERVAL);
      }

      // ==================== Reset Idle Timer ====================

      if (state.idleTimer) {
        clearTimeout(state.idleTimer);
      }

      state.idleTimer = setTimeout(() => {
        stopTypingSession(state, conversationId);
      }, TYPING_IDLE_TIMEOUT);
    },
    [conversationId, enabled],
  );

  // ==================== Stop Typing ====================

  const stopTyping = useCallback(() => {
    stopTypingSession(typingStateRef.current, conversationId);
  }, [conversationId]);

  // ==================== Return ====================

  return {
    notifyTyping,
    stopTyping,
  };
};
