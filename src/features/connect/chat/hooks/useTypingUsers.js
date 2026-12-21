import { useMemo } from "react";

import { useSelector } from "react-redux";

import { useCurrentUser } from "@/hooks/useCurrentUser";

import { selectConversationTyping } from "../store/chatSlice";

import { useGetGroupMembersQuery } from "../services/chatApi";

import { CONVERSATION_TYPE } from "../constants/chat.constants";

// ==================== Typing Users Hook ====================

export const useTypingUsers = (conversation, { enabled = true } = {}) => {
  // ==================== Current User ====================

  const { data: currentUser } = useCurrentUser();

  const currentUserId = currentUser?.id || currentUser?._id;

  // ==================== Conversation Information ====================

  const conversationId = conversation?._id;

  const isGroup = conversation?.type === CONVERSATION_TYPE.GROUP;

  const participant = conversation?.participant;

  // ==================== Redux Typing State ====================

  const typingState = useSelector((state) =>
    selectConversationTyping(state, conversationId),
  );

  // ==================== Fetch Group Members ====================

  const { currentData: membersResponse } = useGetGroupMembersQuery(
    {
      conversationId,
    },
    {
      skip: !enabled || !isGroup || !conversationId || !currentUserId,
    },
  );

  // ==================== Prepare Typing Users ====================

  const typingUsers = useMemo(() => {
    if (!enabled || !conversationId || !currentUserId || !typingState) {
      return [];
    }

    // Create user name lookup map
    const userMap = new Map();

    // Direct conversation participant
    if (!isGroup && participant?._id) {
      userMap.set(String(participant._id), participant.name);
    }

    // Group conversation members
    if (isGroup) {
      const members = membersResponse?.data || [];

      members.forEach((member) => {
        if (!member.user?._id) return;

        userMap.set(String(member.user._id), member.user.name);
      });
    }

    // ==================== Filter Active Typing Users ====================

    return Object.entries(typingState)
      .filter(([userId, typing]) => {
        // Exclude current logged-in user
        if (String(userId) === String(currentUserId)) {
          return false;
        }

        // Ignore inactive typing entries
        if (typing?.isTyping !== true) {
          return false;
        }

        // Direct conversation must contain the other participant
        if (!isGroup && String(userId) !== String(participant?._id)) {
          return false;
        }

        return true;
      })
      .map(([userId]) => ({
        userId,

        name: userMap.get(String(userId)) || "Someone",
      }));
  }, [
    enabled,
    conversationId,
    currentUserId,
    typingState,
    isGroup,
    participant,
    membersResponse,
  ]);

  // ==================== Return ====================

  return {
    typingUsers,

    isTyping: typingUsers.length > 0,
  };
};
