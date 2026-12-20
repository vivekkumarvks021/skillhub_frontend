import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { useCreateDirectConversationMutation } from "../services/chatApi";

const CHAT_PATH = "/dashboard/connect/chat";

// ==================== Start Direct Conversation ====================

export const useStartDirectConversation = () => {
  const navigate = useNavigate();

  const [createDirectConversation, { isLoading, error, reset }] =
    useCreateDirectConversationMutation();

  // ==================== Start Conversation ====================

  const startDirectConversation = useCallback(
    async (recipientId) => {
      if (!recipientId) {
        throw new Error("Recipient ID is required");
      }

      // 1. Create or fetch existing direct conversation
      const response = await createDirectConversation({
        recipientId,
      }).unwrap();

      const conversation = response?.data;

      const conversationId = conversation?._id;

      // 2. Validate response
      if (!conversationId) {
        throw new Error("Unable to initialize conversation");
      }

      // 3. Navigate to selected conversation
      navigate(`${CHAT_PATH}/${conversationId}`);

      // 4. Return conversation
      return conversation;
    },
    [createDirectConversation, navigate],
  );

  return {
    startDirectConversation,
    isStarting: isLoading,
    error,
    reset,
  };
};
