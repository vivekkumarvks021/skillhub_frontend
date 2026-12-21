import { useCallback, useRef, useEffect } from "react";

import { useDispatch } from "react-redux";

import {
  chatApi,
  getMessageChangeTags,
  getConversationAccessTags,
} from "../services/chatApi";

import { emitSocketEvent } from "../utils/socketAck.utils";

import { useMessageAttachments } from "./useMessageAttachments";

import { CHAT_ATTACHMENT_POLICY } from "../constants/chat.constants";

// ==================== Send Message Hook ====================

export const useSendMessage = (conversationId, { enabled = true } = {}) => {
  const dispatch = useDispatch();

  // Prevent simultaneous submissions
  const sendingRef = useRef(false);

  // Preserve failed text/message attempts
  const pendingMessagesRef = useRef(new Map());

  // Preserve failed file message attempts
  const pendingAttachmentMessageRef = useRef(null);

  // Track current conversation and messaging access
  const contextRef = useRef({
    conversationId,
    enabled,
  });

  // ==================== Attachment Hook ====================

  const {
    uploadAttachments,
    clearUploadedAttachments,
    isUploading,
    uploadProgress,
  } = useMessageAttachments(conversationId, {
    enabled,
  });

  // ==================== Conversation Lifecycle ====================

  useEffect(() => {
    contextRef.current = {
      conversationId,
      enabled,
    };

    return () => {
      contextRef.current = null;
    };
  }, [conversationId, enabled]);

  useEffect(() => {
    return () => {
      pendingAttachmentMessageRef.current = null;
    };
  }, [conversationId]);

  // ==================== Send Validation ====================

  const validateSendAccess = useCallback(() => {
    if (!conversationId) {
      throw new Error("Conversation ID is required");
    }

    if (
      !enabled ||
      !contextRef.current?.enabled ||
      contextRef.current.conversationId !== conversationId
    ) {
      throw new Error("Messaging is currently unavailable");
    }

    if (sendingRef.current) {
      throw new Error("A message is already being sent");
    }
  }, [conversationId, enabled]);

  // ==================== Execute Socket Send ====================

  const executeSend = useCallback(
    async (payload) => {
      try {
        const result = await emitSocketEvent("message:send", payload);

        // Refresh relevant RTK Query caches
        dispatch(
          chatApi.util.invalidateTags(
            getMessageChangeTags(payload.conversationId),
          ),
        );

        return result;
      } catch (error) {
        const statusCode = error?.statusCode ?? error?.status;

        // Refresh conversation access
        if ([403, 404].includes(statusCode)) {
          dispatch(
            chatApi.util.invalidateTags(
              getConversationAccessTags(payload.conversationId),
            ),
          );
        }

        // ACK timeout may happen after database commit
        if ([409, 502, 503, 504].includes(statusCode)) {
          dispatch(
            chatApi.util.invalidateTags(
              getMessageChangeTags(payload.conversationId),
            ),
          );
        }

        throw error;
      }
    },
    [dispatch],
  );

  // ==================== Send Message ====================

  const sendMessage = useCallback(
    async (content, { replyTo = null, attachmentIds = [] } = {}) => {
      // 1. Validate messaging access
      validateSendAccess();

      // 2. Validate content
      if (typeof content !== "string") {
        throw new Error("Invalid message content");
      }

      if (
        !Array.isArray(attachmentIds) ||
        attachmentIds.length > CHAT_ATTACHMENT_POLICY.maxFiles
      ) {
        throw new Error("Invalid attachments");
      }

      const normalizedContent = content.trim();

      if (normalizedContent.length > 4000) {
        throw new Error("Message cannot exceed 4000 characters");
      }

      // Prevent empty messages
      if (!normalizedContent && !attachmentIds.length) {
        throw new Error("Message content or attachment is required");
      }

      // 3. Generate payload fingerprint
      const fingerprint = JSON.stringify({
        content: normalizedContent,
        replyTo,
        attachmentIds,
      });

      // 4. Check previous failed attempt
      const previousAttempt = pendingMessagesRef.current.get(conversationId);

      const clientMessageId =
        previousAttempt?.fingerprint === fingerprint
          ? previousAttempt.clientMessageId
          : crypto.randomUUID();

      // 5. Prepare payload
      const payload = {
        conversationId,

        clientMessageId,

        content: normalizedContent,

        replyTo,

        attachmentIds,
      };

      // 6. Preserve attempt before sending
      pendingMessagesRef.current.set(conversationId, {
        fingerprint,
        clientMessageId,
      });

      sendingRef.current = true;

      try {
        const result = await executeSend(payload);

        // Clear attempt after success
        pendingMessagesRef.current.delete(conversationId);

        return result;
      } finally {
        sendingRef.current = false;
      }
    },
    [conversationId, validateSendAccess, executeSend],
  );

  // ==================== Send Message With Attachments ====================

  const sendMessageWithAttachments = useCallback(
    async (content, files = [], { replyTo = null } = {}) => {
      // 1. Validate messaging access
      validateSendAccess();

      // 2. Validate content
      if (typeof content !== "string") {
        throw new Error("Invalid message content");
      }

      const normalizedContent = content.trim();

      if (normalizedContent.length > 4000) {
        throw new Error("Message cannot exceed 4000 characters");
      }

      // 3. Validate selected files
      if (
        !Array.isArray(files) ||
        !files.length ||
        files.length > CHAT_ATTACHMENT_POLICY.maxFiles
      ) {
        throw new Error("Invalid attachment selection");
      }

      // 4. Find previous attachment message attempt
      const previousAttempt = pendingAttachmentMessageRef.current;

      const isSameAttempt =
        previousAttempt?.conversationId === conversationId &&
        previousAttempt.content === normalizedContent &&
        previousAttempt.replyTo === replyTo &&
        previousAttempt.files.length === files.length &&
        previousAttempt.files.every((file, index) => file === files[index]);

      // Reuse clientMessageId on retry
      const clientMessageId = isSameAttempt
        ? previousAttempt.clientMessageId
        : crypto.randomUUID();

      // 5. Preserve logical message attempt before upload
      const attempt = {
        conversationId,

        clientMessageId,

        content: normalizedContent,

        replyTo,

        files: [...files],
      };

      pendingAttachmentMessageRef.current = attempt;

      sendingRef.current = true;

      try {
        // 6. Upload selected files
        const attachmentIds = await uploadAttachments(files);

        // 7. Recheck access after uploads
        if (
          !contextRef.current?.enabled ||
          contextRef.current.conversationId !== conversationId
        ) {
          throw new Error("Messaging is currently unavailable");
        }

        // 8. Prepare message payload
        const payload = {
          conversationId,

          clientMessageId,

          content: normalizedContent,

          replyTo,

          attachmentIds,
        };

        // 9. Send message using socket
        const result = await executeSend(payload);

        // 10. Clear successful message attempt
        if (pendingAttachmentMessageRef.current === attempt) {
          pendingAttachmentMessageRef.current = null;
        }

        // 11. Clear uploaded attachment cache
        if (contextRef.current?.conversationId === conversationId) {
          clearUploadedAttachments();
        }

        return result;
      } catch (error) {
        const statusCode = error?.statusCode ?? error?.status;

        // Re-upload on retry if attachment conflict occurs.
        // Keep the same clientMessageId.
        if (
          statusCode === 409 &&
          contextRef.current?.conversationId === conversationId
        ) {
          clearUploadedAttachments();
        }

        throw error;
      } finally {
        sendingRef.current = false;
      }
    },
    [
      conversationId,
      validateSendAccess,
      uploadAttachments,
      clearUploadedAttachments,
      executeSend,
    ],
  );

  // ==================== Return ====================

  return {
    sendMessage,

    sendMessageWithAttachments,

    isUploading,

    uploadProgress,
  };
};
