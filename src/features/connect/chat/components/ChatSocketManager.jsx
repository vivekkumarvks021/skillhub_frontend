import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate, matchPath } from "react-router-dom";

import {
  connectChatSocket,
  disconnectChatSocket,
  isChatSocketReady,
} from "../socket/chatSocket";

import { registerChatSocketEvents } from "../socket/chatSocketEvents";

import { setSocketConnectionStatus, resetChatState } from "../store/chatSlice";

import {
  CHAT_PAGINATION,
  SOCKET_CONNECTION_STATUS,
} from "../constants/chat.constants";

import { chatApi } from "../services/chatApi";

const CHAT_PATH = "/dashboard/connect/chat";

const ALLOWED_ROLES = ["developer", "employer"];

// ==================== Route Helpers ====================

const getActiveConversationId = (pathname) => {
  const match = matchPath(
    {
      path: `${CHAT_PATH}/:conversationId`,
      end: true,
    },
    pathname,
  );

  return match?.params?.conversationId || null;
};

// ==================== Chat Socket Manager ====================

const ChatSocketManager = ({ user, onSessionInvalid }) => {
  const dispatch = useDispatch();

  const location = useLocation();

  const navigate = useNavigate();

  const userId = String(user?.id || user?._id || "");

  const isAllowedRole = ALLOWED_ROLES.includes(user?.role);

  // ==================== Latest Values ====================

  const latestRef = useRef({
    pathname: location.pathname,
    navigate,
    onSessionInvalid,
  });

  useEffect(() => {
    latestRef.current = {
      pathname: location.pathname,
      navigate,
      onSessionInvalid,
    };
  }, [location.pathname, navigate, onSessionInvalid]);

  // ==================== Socket Lifecycle ====================

  useEffect(() => {
    // Connect only authenticated developers and employers
    if (!userId || !isAllowedRole) {
      return;
    }

    let active = true;
    let readyGeneration = 0;

    // ==================== Invalid Session ====================

    const handleInvalidSession = (reason) => {
      latestRef.current.onSessionInvalid?.(reason);
    };

    // ==================== Conversation Access Revoked ====================

    const handleConversationAccessRevoked = (conversationId) => {
      const activeConversationId = getActiveConversationId(
        latestRef.current.pathname,
      );

      // Navigate away only if affected conversation is open
      if (activeConversationId === conversationId) {
        latestRef.current.navigate(CHAT_PATH, {
          replace: true,
        });
      }
    };

    // ==================== Session Ready ====================

    const handleSessionReady = async ({
      userId: socketUserId,
      isReconnect,
    }) => {
      const currentGeneration = ++readyGeneration;

      // 1. Verify authenticated socket identity
      if (String(socketUserId) !== userId) {
        disconnectChatSocket();

        dispatch(resetChatState());

        dispatch(chatApi.util.resetApiState());

        handleInvalidSession("identity-mismatch");

        return;
      }

      // Initial page data will be fetched by normal query hooks
      if (!isReconnect) {
        return;
      }

      const pathname = latestRef.current.pathname;

      const isChatPage =
        pathname === CHAT_PATH || pathname.startsWith(`${CHAT_PATH}/`);

      // Other active queries are refreshed through cache invalidation
      if (!isChatPage) {
        return;
      }

      const conversationId = getActiveConversationId(pathname);

      // 2. Refresh conversation list
      const requests = [
        dispatch(
          chatApi.endpoints.getMyConversations.initiate(
            {
              page: CHAT_PAGINATION.DEFAULT_PAGE,
              limit: CHAT_PAGINATION.CONVERSATIONS_LIMIT,
              archived: false,
            },
            {
              subscribe: false,
              forceRefetch: true,
            },
          ),
        ).unwrap(),
      ];

      // 3. Refresh active conversation
      if (conversationId) {
        requests.push(
          dispatch(
            chatApi.endpoints.getConversationDetails.initiate(
              {
                conversationId,
              },
              {
                subscribe: false,
                forceRefetch: true,
              },
            ),
          ).unwrap(),

          dispatch(
            chatApi.endpoints.getMessages.initiate(
              {
                conversationId,
                limit: CHAT_PAGINATION.MESSAGES_LIMIT,
                cursor: null,
              },
              {
                subscribe: false,
                forceRefetch: true,
              },
            ),
          ).unwrap(),
        );
      }

      // 4. Wait for synchronization
      try {
        await Promise.all(requests);
      } catch (error) {
        if (
          !active ||
          currentGeneration !== readyGeneration ||
          !isChatSocketReady()
        ) {
          return;
        }

        if (conversationId && [403, 404].includes(error?.status)) {
          handleConversationAccessRevoked(conversationId);

          return;
        }

        throw error;
      }
    };

    // ==================== Register Socket Listeners ====================

    const cleanupSocketEvents = registerChatSocketEvents({
      dispatch,
      onSessionReady: handleSessionReady,
      onSessionInvalid: handleInvalidSession,
      onConversationAccessRevoked: handleConversationAccessRevoked,
    });

    // ==================== Connect Socket ====================

    dispatch(setSocketConnectionStatus(SOCKET_CONNECTION_STATUS.CONNECTING));

    connectChatSocket();

    // ==================== Cleanup ====================

    return () => {
      active = false;

      readyGeneration += 1;

      cleanupSocketEvents();

      disconnectChatSocket();

      dispatch(resetChatState());
    };
  }, [dispatch, userId, isAllowedRole]);

  return null;
};

export default ChatSocketManager;
