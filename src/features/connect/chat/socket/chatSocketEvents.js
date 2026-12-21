import {
  chatSocket,
  disconnectChatSocket,
  isChatSocketReady,
} from "./chatSocket";

import {
  CHAT_SOCKET_EVENTS,
  SOCKET_CONNECTION_STATUS,
} from "../constants/chat.constants";

import {
  chatApi,
  CHAT_TAGS,
  getConversationChangeTags,
  getConversationAccessTags,
  getMessageChangeTags,
  getReceiptChangeTags,
} from "../services/chatApi";

import {
  networkApi,
  NETWORK_TAGS,
} from "@/features/connect/network/services/networkApi";

import {
  setSocketConnectionStatus,
  setSocketError,
  setChatSyncing,
  updateUserPresence,
  updateTypingStatus,
  clearUserPresence,
  clearConversationTyping,
  expireTypingIndicators,
  resetChatState,
} from "../store/chatSlice";

import { createBackgroundDeliveryQueue } from "../utils/backgroundDelivery.utils";

import { createPendingDeliverySync } from "../utils/pendingDeliverySync.utils";

// ==================== Presence Synchronization Version ====================

let presenceSyncGeneration = 0;

export const getPresenceSyncGeneration = () => presenceSyncGeneration;

const invalidatePresenceSnapshots = () => {
  presenceSyncGeneration += 1;
};

// ==================== Register Socket Events ====================

export const registerChatSocketEvents = ({
  dispatch,
  onSessionReady,
  onSessionInvalid,
  onConversationAccessRevoked,
}) => {
  let hasBeenReady = false;
  let syncGeneration = 0;
  let disposed = false;

  // Background message delivery queue
  const backgroundDeliveryQueue = createBackgroundDeliveryQueue();

  // Pending message delivery synchronization
  const pendingDeliverySync = createPendingDeliverySync({
    dispatch,

    enqueueDelivery: (payload) => backgroundDeliveryQueue.enqueue(payload),
  });

  const EVENTS = CHAT_SOCKET_EVENTS;
  const STATUS = SOCKET_CONNECTION_STATUS;

  // ==================================================
  // Connection Lifecycle
  // ==================================================

  const handleConnect = () => {
    dispatch(
      setSocketConnectionStatus(
        hasBeenReady ? STATUS.RECONNECTING : STATUS.CONNECTING,
      ),
    );

    dispatch(setSocketError(null));
  };

  const handleReconnectAttempt = () => {
    dispatch(setSocketConnectionStatus(STATUS.RECONNECTING));
  };

  const handleDisconnect = () => {
    // NEW: Stop pending delivery synchronization
    pendingDeliverySync.stop();

    // Stop pending background deliveries
    backgroundDeliveryQueue.stop();

    invalidatePresenceSnapshots();

    syncGeneration += 1;

    dispatch(
      setSocketConnectionStatus(
        chatSocket.active ? STATUS.RECONNECTING : STATUS.DISCONNECTED,
      ),
    );
  };

  const handleConnectError = (error) => {
    // NEW: Stop pending delivery synchronization
    pendingDeliverySync.stop();

    // Stop pending background deliveries
    backgroundDeliveryQueue.stop();

    invalidatePresenceSnapshots();

    syncGeneration += 1;

    if (error?.data?.statusCode === 401) {
      handleInvalidSession("unauthorized");

      return;
    }

    dispatch(
      setSocketConnectionStatus(
        chatSocket.active ? STATUS.RECONNECTING : STATUS.ERROR,
      ),
    );

    dispatch(setSocketError(error?.message || "Socket connection failed"));
  };

  // ==================================================
  // Session Lifecycle
  // ==================================================

  const handleSessionReady = async (payload) => {
    const isReconnect = hasBeenReady;

    hasBeenReady = true;

    const currentGeneration = ++syncGeneration;

    // Start authenticated background delivery queue
    backgroundDeliveryQueue.start(payload?.userId);

    dispatch(setSocketConnectionStatus(STATUS.CONNECTED));

    dispatch(setChatSyncing(true));

    // Refresh server state after connection
    dispatch(chatApi.util.invalidateTags(Object.values(CHAT_TAGS)));

    dispatch(networkApi.util.invalidateTags(Object.values(NETWORK_TAGS)));

    // NEW: Recover undelivered messages after login
    // or reconnection
    void pendingDeliverySync.start(payload?.userId);

    try {
      // Additional synchronization will be handled
      // by ChatSocketManager
      await onSessionReady?.({
        userId: payload?.userId,
        isReconnect,
      });
    } catch (error) {
      if (!disposed && currentGeneration === syncGeneration) {
        dispatch(
          setSocketError(error.message || "Chat synchronization failed"),
        );
      }
    } finally {
      if (
        !disposed &&
        currentGeneration === syncGeneration &&
        isChatSocketReady()
      ) {
        dispatch(setChatSyncing(false));
      }
    }
  };

  const handleInvalidSession = (reason) => {
    // NEW: Stop pending delivery synchronization
    pendingDeliverySync.stop();

    // Stop all pending background deliveries
    backgroundDeliveryQueue.stop();

    invalidatePresenceSnapshots();

    syncGeneration += 1;

    disconnectChatSocket();

    // Clear chat-specific Redux state
    dispatch(resetChatState());

    // Clear all shared RTK Query caches
    dispatch(chatApi.util.resetApiState());

    // Notify authentication lifecycle manager
    onSessionInvalid?.(reason);
  };

  const handleSessionExpired = () => {
    handleInvalidSession("expired");
  };

  const handleSessionRevoked = () => {
    handleInvalidSession("revoked");
  };

  // ==================================================
  // Conversation Management Events
  // ==================================================

  const handleConversationChange = (payload) => {
    const { conversationId } = payload || {};

    if (!conversationId) {
      return;
    }

    dispatch(
      chatApi.util.invalidateTags(getConversationChangeTags(conversationId)),
    );
  };

  const handleConversationCreated = () => {
    dispatch(chatApi.util.invalidateTags([CHAT_TAGS.CONVERSATIONS]));
  };

  const handleMemberAdded = (payload) => {
    const { conversationId } = payload || {};

    if (!conversationId) {
      return;
    }

    // Refresh membership and history visibility
    dispatch(
      chatApi.util.invalidateTags(getConversationAccessTags(conversationId)),
    );
  };

  // ==================== Conversation Access Revoked ====================

  const handleConversationAccessRevoked = (payload) => {
    const { conversationId } = payload || {};

    if (!conversationId) {
      return;
    }

    dispatch(clearConversationTyping(conversationId));

    dispatch(
      chatApi.util.invalidateTags(getConversationAccessTags(conversationId)),
    );

    // Close inaccessible conversation if currently open
    onConversationAccessRevoked?.(conversationId);
  };

  // ==================================================
  // Message Events
  // ==================================================

  const handleMessageChange = (payload) => {
    const { conversationId } = payload || {};

    if (!conversationId) {
      return;
    }

    dispatch(chatApi.util.invalidateTags(getMessageChangeTags(conversationId)));
  };

  // ==================== Message Created ====================

  const handleMessageCreated = (payload) => {
    // Refresh conversation list and message history
    handleMessageChange(payload);

    // Automatically acknowledge incoming message delivery
    if (isChatSocketReady()) {
      backgroundDeliveryQueue.enqueue(payload);
    }
  };

  // ==================================================
  // Receipt Events
  // ==================================================

  const handleReceiptUpdated = (payload) => {
    const { conversationId } = payload || {};

    if (!conversationId) {
      return;
    }

    dispatch(chatApi.util.invalidateTags(getReceiptChangeTags(conversationId)));
  };

  const handleUnreadChanged = () => {
    dispatch(chatApi.util.invalidateTags([CHAT_TAGS.CONVERSATIONS]));
  };

  // ==================================================
  // Presence Events
  // ==================================================

  const handlePresenceUpdated = (payload) => {
    dispatch(updateUserPresence(payload));
  };

  // ==================================================
  // Typing Events
  // ==================================================

  const handleTypingUpdated = (payload) => {
    if (!payload) {
      return;
    }

    // Handle typing events that arrive after expiration
    if (payload.isTyping && payload.expiresAt <= Date.now()) {
      dispatch(
        updateTypingStatus({
          ...payload,

          isTyping: false,

          expiresAt: null,
        }),
      );

      return;
    }

    dispatch(updateTypingStatus(payload));
  };

  // ==================================================
  // Network Relationship Events
  // ==================================================

  const handleRelationshipUpdated = (payload) => {
    const { userId, conversationId } = payload || {};

    invalidatePresenceSnapshots();

    // Clear possibly outdated presence permissions
    if (userId) {
      dispatch(clearUserPresence(userId));
    }

    // Refresh direct conversation permissions
    if (conversationId) {
      dispatch(clearConversationTyping(conversationId));

      dispatch(
        chatApi.util.invalidateTags(getConversationChangeTags(conversationId)),
      );
    } else {
      dispatch(chatApi.util.invalidateTags([CHAT_TAGS.CONVERSATIONS]));
    }

    // Refresh My Network data
    dispatch(networkApi.util.invalidateTags(Object.values(NETWORK_TAGS)));
  };

  // ==================================================
  // Socket Event Registration
  // ==================================================

  const socketListeners = [
    // Connection
    ["connect", handleConnect],
    ["disconnect", handleDisconnect],
    ["connect_error", handleConnectError],

    // Session
    [EVENTS.SESSION_READY, handleSessionReady],
    [EVENTS.SESSION_EXPIRED, handleSessionExpired],
    [EVENTS.SESSION_REVOKED, handleSessionRevoked],

    // Conversation management
    [EVENTS.CONVERSATION_CREATED, handleConversationCreated],

    [EVENTS.CONVERSATION_UPDATED, handleConversationChange],

    [EVENTS.CONVERSATION_DELETED, handleConversationAccessRevoked],

    [EVENTS.CONVERSATION_ACCESS_REVOKED, handleConversationAccessRevoked],

    // Group management
    [EVENTS.MEMBER_ADDED, handleMemberAdded],
    [EVENTS.MEMBER_REMOVED, handleConversationChange],
    [EVENTS.MEMBER_LEFT, handleConversationChange],
    [EVENTS.ROLE_UPDATED, handleConversationChange],

    [EVENTS.OWNERSHIP_TRANSFERRED, handleConversationChange],

    // Messages
    [EVENTS.MESSAGE_CREATED, handleMessageCreated],
    [EVENTS.MESSAGE_UPDATED, handleMessageChange],
    [EVENTS.MESSAGE_DELETED, handleMessageChange],

    // Message receipts
    [EVENTS.RECEIPT_UPDATED, handleReceiptUpdated],

    [EVENTS.CONVERSATION_UNREAD_CHANGED, handleUnreadChanged],

    // Presence and typing
    [EVENTS.PRESENCE_UPDATED, handlePresenceUpdated],

    [EVENTS.TYPING_UPDATED, handleTypingUpdated],

    // Network
    [EVENTS.RELATIONSHIP_UPDATED, handleRelationshipUpdated],
  ];

  socketListeners.forEach(([event, handler]) => {
    chatSocket.on(event, handler);
  });

  // Reconnection events belong to Socket.IO Manager
  chatSocket.io.on("reconnect_attempt", handleReconnectAttempt);

  // ==================================================
  // Typing Expiration Timer
  // ==================================================

  const typingTimer = window.setInterval(() => {
    dispatch(expireTypingIndicators(Date.now()));
  }, 1000);

  // ==================================================
  // Cleanup
  // ==================================================

  return () => {
    disposed = true;

    syncGeneration += 1;

    invalidatePresenceSnapshots();

    // NEW: Stop pending synchronization before
    // clearing background delivery queue
    pendingDeliverySync.stop();

    // Clear background delivery queue and timers
    backgroundDeliveryQueue.stop();

    socketListeners.forEach(([event, handler]) => {
      chatSocket.off(event, handler);
    });

    chatSocket.io.off("reconnect_attempt", handleReconnectAttempt);

    window.clearInterval(typingTimer);
  };
};
