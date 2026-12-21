import { useState, useCallback, useRef } from "react";

import { useDispatch } from "react-redux";

import {
  chatApi,
  getMessageChangeTags,
  getConversationAccessTags,
} from "../services/chatApi";

import { emitSocketEvent } from "../utils/socketAck.utils";

const MAX_MESSAGE_LENGTH = 4000;

// ==================== Message Mutation Hook ====================

export const useMessageMutations = (
  conversationId,
  { enabled = true } = {},
) => {
  const dispatch = useDispatch();

  // ==================== Local State ====================

  const [mutationType, setMutationType] = useState(null);

  // ==================== References ====================

  const mutationRef = useRef(false);

  // ==================== Derived State ====================

  const isUpdating = mutationType === "edit";

  const isDeleting = mutationType === "delete";

  const isMutating = mutationType !== null;

  // ==================== Execute Message Mutation ====================

  const executeMutation = useCallback(
    async (action, { messageId, content, expectedUpdatedAt } = {}) => {
      // 1. Validate conversation
      if (!/^[a-fA-F0-9]{24}$/.test(String(conversationId || ""))) {
        throw new Error("Invalid conversation ID");
      }

      // 2. Validate messaging access
      if (!enabled) {
        throw new Error("Message action is currently unavailable");
      }

      // 3. Prevent simultaneous mutations
      if (mutationRef.current) {
        throw new Error("Another message action is in progress");
      }

      // 4. Validate message ID
      if (!/^[a-fA-F0-9]{24}$/.test(String(messageId || ""))) {
        throw new Error("Invalid message ID");
      }

      // 5. Validate expected updatedAt
      if (
        typeof expectedUpdatedAt !== "string" ||
        Number.isNaN(Date.parse(expectedUpdatedAt))
      ) {
        throw new Error("Valid message update timestamp is required");
      }

      // 6. Prepare common payload
      const payload = {
        conversationId,

        messageId,

        expectedUpdatedAt,
      };

      // 7. Validate content for edit action
      if (action === "edit") {
        if (typeof content !== "string") {
          throw new Error("Invalid message content");
        }

        const normalizedContent = content.trim();

        if (
          !normalizedContent ||
          normalizedContent.length > MAX_MESSAGE_LENGTH
        ) {
          throw new Error("Message must contain between 1 and 4000 characters");
        }

        payload.content = normalizedContent;
      }

      // 8. Determine socket event
      const eventName = action === "edit" ? "message:edit" : "message:delete";

      mutationRef.current = true;

      setMutationType(action);

      try {
        // 9. Execute mutation and wait for acknowledgement
        const result = await emitSocketEvent(eventName, payload);

        // 10. Refresh relevant RTK Query caches
        dispatch(
          chatApi.util.invalidateTags(getMessageChangeTags(conversationId)),
        );

        return result;
      } catch (error) {
        const statusCode = error?.statusCode ?? error?.status;

        // 11. Refresh conversation access
        if ([403, 404].includes(statusCode)) {
          dispatch(
            chatApi.util.invalidateTags(
              getConversationAccessTags(conversationId),
            ),
          );
        }

        // 12. Handle conflicts and uncertain mutation results
        if (!statusCode || [409, 500, 502, 503, 504].includes(statusCode)) {
          dispatch(
            chatApi.util.invalidateTags(getMessageChangeTags(conversationId)),
          );
        }

        throw error;
      } finally {
        mutationRef.current = false;

        setMutationType(null);
      }
    },
    [conversationId, enabled, dispatch],
  );

  // ==================== Edit Message ====================

  const editMessage = useCallback(
    (payload) => {
      return executeMutation("edit", payload);
    },
    [executeMutation],
  );

  // ==================== Delete Message ====================

  const deleteMessage = useCallback(
    (payload) => {
      return executeMutation("delete", payload);
    },
    [executeMutation],
  );

  // ==================== Return ====================

  return {
    editMessage,
    deleteMessage,
    isUpdating,
    isDeleting,
    isMutating,
  };
};
