import { useCallback, useRef } from "react";

import { useDispatch } from "react-redux";

import {
  chatApi,
  getMessageChangeTags,
  getConversationAccessTags,
} from "../services/chatApi";

import { emitSocketEvent } from "../utils/socketAck.utils";

// ==================== Send Message Hook ====================

export const useSendMessage = (conversationId, { enabled = true } = {}) => {
  const dispatch = useDispatch();

  // Prevent simultaneous submissions
  const sendingRef = useRef(false);

  // Preserve the last failed message attempt per conversation
  const pendingMessagesRef = useRef(new Map());

  // ==================== Send Message ====================

  const sendMessage = useCallback(
    async (content, { replyTo = null, attachmentIds = [] } = {}) => {
      // 1. Validate conversation
      if (!conversationId) {
        throw new Error("Conversation ID is required");
      }

      // 2. Validate messaging access
      if (!enabled) {
        throw new Error("Messaging is currently unavailable");
      }

      // 3. Prevent simultaneous submissions
      if (sendingRef.current) {
        throw new Error("A message is already being sent");
      }

      // 4. Validate content
      if (typeof content !== "string") {
        throw new Error("Invalid message content");
      }

      if (!Array.isArray(attachmentIds)) {
        throw new Error("Invalid attachments");
      }

      const normalizedContent = content.trim();

      // 5. Prevent empty messages
      if (!normalizedContent && !attachmentIds.length) {
        throw new Error("Message content or attachment is required");
      }

      // 6. Generate payload fingerprint
      const fingerprint = JSON.stringify({
        content: normalizedContent,
        replyTo,
        attachmentIds,
      });

      // 7. Check previous failed attempt
      const previousAttempt = pendingMessagesRef.current.get(conversationId);

      // Reuse clientMessageId when retrying the same message
      const clientMessageId =
        previousAttempt?.fingerprint === fingerprint
          ? previousAttempt.clientMessageId
          : crypto.randomUUID();

      // 8. Prepare payload
      const payload = {
        conversationId,
        clientMessageId,
        content: normalizedContent,
        replyTo,
        attachmentIds,
      };

      // 9. Store attempt before sending
      pendingMessagesRef.current.set(conversationId, {
        fingerprint,
        clientMessageId,
      });

      sendingRef.current = true;

      try {
        // 10. Send message and wait for ACK
        const result = await emitSocketEvent("message:send", payload);

        // 11. Remove pending attempt after success
        pendingMessagesRef.current.delete(conversationId);

        // 12. Refresh relevant RTK Query caches
        dispatch(
          chatApi.util.invalidateTags(getMessageChangeTags(conversationId)),
        );

        return result;
      } catch (error) {
        const statusCode = error?.statusCode ?? error?.status;

        // Refresh conversation access on authorization errors
        if ([403, 404].includes(statusCode)) {
          dispatch(
            chatApi.util.invalidateTags(
              getConversationAccessTags(conversationId),
            ),
          );
        }

        // ACK timeout may happen after database commit
        if ([409, 502, 503, 504].includes(statusCode)) {
          dispatch(
            chatApi.util.invalidateTags(getMessageChangeTags(conversationId)),
          );
        }

        // Keep pending clientMessageId for retry
        throw error;
      } finally {
        sendingRef.current = false;
      }
    },
    [conversationId, enabled, dispatch],
  );

  // ==================== Return ====================

  return {
    sendMessage,
  };
};
