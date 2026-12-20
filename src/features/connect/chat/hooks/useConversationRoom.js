import { useEffect, useState, useCallback } from "react";

import { useSelector } from "react-redux";

import { selectIsChatConnected } from "../store/chatSlice";

import { emitSocketEvent } from "../utils/socketAck.utils";

// ==================== Room Operation Queue ====================

let roomOperationQueue = Promise.resolve();

const enqueueRoomOperation = (operation) => {
  const nextOperation = roomOperationQueue.then(operation);

  roomOperationQueue = nextOperation.catch(() => {});

  return nextOperation;
};

// ==================== Initial Room State ====================

const INITIAL_ROOM_STATE = {
  conversationId: null,
  status: "idle",
  error: null,
};

// ==================== Conversation Room Hook ====================

export const useConversationRoom = (
  conversationId,
  { enabled = true } = {},
) => {
  // ==================== Redux State ====================

  const isConnected = useSelector(selectIsChatConnected);

  // ==================== Local State ====================

  const [roomState, setRoomState] = useState(INITIAL_ROOM_STATE);

  const [retryCount, setRetryCount] = useState(0);

  // ==================== Room Lifecycle ====================

  useEffect(() => {
    if (!conversationId || !enabled || !isConnected) {
      setRoomState(INITIAL_ROOM_STATE);

      return;
    }

    let isCancelled = false;
    let joinAttempted = false;

    setRoomState({
      conversationId,
      status: "joining",
      error: null,
    });

    // ==================== Join Conversation ====================

    enqueueRoomOperation(async () => {
      if (isCancelled) return;

      joinAttempted = true;

      try {
        await emitSocketEvent("conversation:join", {
          conversationId,
        });

        if (isCancelled) return;

        setRoomState({
          conversationId,
          status: "joined",
          error: null,
        });
      } catch (error) {
        if (isCancelled) return;

        setRoomState({
          conversationId,
          status: "error",
          error,
        });
      }
    });

    // ==================== Leave Conversation ====================

    return () => {
      isCancelled = true;

      enqueueRoomOperation(async () => {
        if (!joinAttempted) return;

        try {
          await emitSocketEvent("conversation:leave", {
            conversationId,
          });
        } catch (error) {
          // Socket may already be disconnected.
          // Socket.IO removes rooms on disconnection.
          // Leave is best-effort during cleanup.
        }
      });
    };
  }, [conversationId, enabled, isConnected, retryCount]);

  // ==================== Retry Join ====================

  const retryJoin = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  // ==================== Derived State ====================

  const isCurrentRoom =
    Boolean(conversationId) && roomState.conversationId === conversationId;

  const isRoomJoined =
    enabled && isConnected && isCurrentRoom && roomState.status === "joined";

  const isJoining =
    enabled && isConnected && isCurrentRoom && roomState.status === "joining";

  const roomError =
    enabled && isConnected && isCurrentRoom ? roomState.error : null;

  // ==================== Return ====================

  return {
    isConnected,
    isRoomJoined,
    isJoining,
    roomError,
    retryJoin,
  };
};
