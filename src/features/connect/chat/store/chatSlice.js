import { createSlice } from "@reduxjs/toolkit";

import { SOCKET_CONNECTION_STATUS } from "../constants/chat.constants";

// ==================== Initial State ====================

const initialState = {
  connectionStatus: SOCKET_CONNECTION_STATUS.DISCONNECTED,

  isSyncing: false,

  socketError: null,

  presenceByUserId: {},

  typingByConversationId: {},
};

// ==================== Helpers ====================

const isValidId = (id) =>
  typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);

// ==================== Apply Presence Update ====================

const applyPresenceUpdate = (state, payload) => {
  const { userId, isOnline, version } = payload || {};

  if (
    !isValidId(userId) ||
    typeof isOnline !== "boolean" ||
    !Number.isSafeInteger(version)
  ) {
    return;
  }

  const normalizedUserId = userId.toLowerCase();

  const existingPresence = state.presenceByUserId[normalizedUserId];

  // Ignore outdated presence events
  if (existingPresence && existingPresence.version >= version) {
    return;
  }

  state.presenceByUserId[normalizedUserId] = {
    isOnline,
    version,
  };
};

// ==================== Chat Slice ====================

const chatSlice = createSlice({
  name: "chat",

  initialState,

  reducers: {
    // ==================== Connection State ====================

    setSocketConnectionStatus: (state, action) => {
      state.connectionStatus = action.payload;

      // Socket will be marked connected only after session:ready
      if (action.payload === SOCKET_CONNECTION_STATUS.CONNECTED) {
        state.socketError = null;
      } else {
        state.isSyncing = false;

        // Clear stale real-time state
        state.presenceByUserId = {};
        state.typingByConversationId = {};
      }
    },

    setSocketError: (state, action) => {
      state.socketError = action.payload;
    },

    setChatSyncing: (state, action) => {
      state.isSyncing = action.payload;
    },

    // ==================== Presence State ====================

    updateUserPresence: (state, action) => {
      applyPresenceUpdate(state, action.payload);
    },

    updatePresenceSnapshot: (state, action) => {
      if (!Array.isArray(action.payload)) {
        return;
      }

      action.payload.forEach((presence) => {
        applyPresenceUpdate(state, presence);
      });
    },

    clearUserPresence: (state, action) => {
      const userId = action.payload;

      if (isValidId(userId)) {
        delete state.presenceByUserId[userId.toLowerCase()];
      }
    },

    clearAllPresence: (state) => {
      state.presenceByUserId = {};
    },

    // ==================== Typing State ====================

    updateTypingStatus: (state, action) => {
      const { conversationId, userId, isTyping, expiresAt, version } =
        action.payload || {};

      if (
        !isValidId(conversationId) ||
        !isValidId(userId) ||
        typeof isTyping !== "boolean" ||
        !Number.isSafeInteger(version) ||
        (isTyping && !Number.isFinite(expiresAt))
      ) {
        return;
      }

      const normalizedConversationId = conversationId.toLowerCase();

      const normalizedUserId = userId.toLowerCase();

      // Create conversation typing state if not available
      if (!state.typingByConversationId[normalizedConversationId]) {
        state.typingByConversationId[normalizedConversationId] = {};
      }

      const typingUsers =
        state.typingByConversationId[normalizedConversationId];

      const existingTypingStatus = typingUsers[normalizedUserId];

      // Ignore outdated typing events
      if (existingTypingStatus && existingTypingStatus.version >= version) {
        return;
      }

      // Preserve version even after typing stops
      typingUsers[normalizedUserId] = {
        isTyping,
        expiresAt: isTyping ? expiresAt : null,
        version,
      };
    },

    // ==================== Expire Typing Indicators ====================

    expireTypingIndicators: (state, action) => {
      const now = action.payload;

      if (!Number.isFinite(now)) {
        return;
      }

      Object.values(state.typingByConversationId).forEach((typingUsers) => {
        Object.values(typingUsers).forEach((typing) => {
          if (typing.isTyping && typing.expiresAt <= now) {
            typing.isTyping = false;
            typing.expiresAt = null;
          }
        });
      });
    },

    // ==================== Clear Conversation Typing ====================

    clearConversationTyping: (state, action) => {
      const conversationId = action.payload;

      if (isValidId(conversationId)) {
        delete state.typingByConversationId[conversationId.toLowerCase()];
      }
    },

    clearAllTyping: (state) => {
      state.typingByConversationId = {};
    },

    // ==================== Reset Chat State ====================

    resetChatState: () => initialState,
  },
});

// ==================== Export Actions ====================

export const {
  setSocketConnectionStatus,
  setSocketError,
  setChatSyncing,

  updateUserPresence,
  updatePresenceSnapshot,
  clearUserPresence,
  clearAllPresence,

  updateTypingStatus,
  expireTypingIndicators,
  clearConversationTyping,
  clearAllTyping,

  resetChatState,
} = chatSlice.actions;

// ==================== Selectors ====================

const EMPTY_TYPING_STATE = Object.freeze({});

export const selectSocketConnectionStatus = (state) =>
  state.chat.connectionStatus;

export const selectIsChatConnected = (state) =>
  state.chat.connectionStatus === SOCKET_CONNECTION_STATUS.CONNECTED;

export const selectIsChatSyncing = (state) => state.chat.isSyncing;

export const selectSocketError = (state) => state.chat.socketError;

export const selectPresenceByUserId = (state) => state.chat.presenceByUserId;

export const selectIsUserOnline = (state, userId) => {
  if (!isValidId(userId)) {
    return null;
  }

  return state.chat.presenceByUserId[userId.toLowerCase()]?.isOnline ?? null;
};

export const selectConversationTyping = (state, conversationId) => {
  if (!isValidId(conversationId)) {
    return EMPTY_TYPING_STATE;
  }

  return (
    state.chat.typingByConversationId[conversationId.toLowerCase()] ||
    EMPTY_TYPING_STATE
  );
};

// ==================== Export Reducer ====================

export default chatSlice.reducer;
