import { useEffect } from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  selectIsChatConnected,
  updatePresenceSnapshot,
} from "../store/chatSlice";

import { emitSocketEvent } from "../utils/socketAck.utils";

import { getPresenceSyncGeneration } from "../socket/chatSocketEvents";

const PRESENCE_BATCH_SIZE = 100;

// ==================== Normalize User IDs ====================

const normalizeUserIds = (userIds = []) => {
  if (!Array.isArray(userIds)) return [];

  return [
    ...new Set(
      userIds
        .filter(
          (userId) =>
            typeof userId === "string" && /^[a-fA-F0-9]{24}$/.test(userId),
        )
        .map((userId) => userId.toLowerCase()),
    ),
  ].sort();
};

// ==================== Presence Snapshot Hook ====================

export const usePresenceSnapshot = (userIds = [], { enabled = true } = {}) => {
  const dispatch = useDispatch();

  // ==================== Redux State ====================

  const isConnected = useSelector(selectIsChatConnected);

  // Stable dependency key
  const userIdsKey = normalizeUserIds(userIds).join(",");

  // ==================== Synchronize Presence ====================

  useEffect(() => {
    if (!enabled || !isConnected || !userIdsKey) {
      return;
    }

    let isCancelled = false;

    const generation = getPresenceSyncGeneration();

    const normalizedUserIds = userIdsKey.split(",");

    // ==================== Check Request Validity ====================

    const isRequestValid = () =>
      !isCancelled && generation === getPresenceSyncGeneration();

    // ==================== Fetch Presence ====================

    const synchronizePresence = async () => {
      try {
        for (
          let index = 0;
          index < normalizedUserIds.length;
          index += PRESENCE_BATCH_SIZE
        ) {
          if (!isRequestValid()) return;

          const batch = normalizedUserIds.slice(
            index,
            index + PRESENCE_BATCH_SIZE,
          );

          const response = await emitSocketEvent("presence:get", {
            userIds: batch,
          });

          if (!isRequestValid()) return;

          const presenceData = response?.data ?? response;

          if (!Array.isArray(presenceData)) {
            throw new Error("Invalid presence response");
          }

          // Update Redux presence state
          dispatch(updatePresenceSnapshot(presenceData));
        }
      } catch (error) {
        if (isRequestValid()) {
          console.warn("Unable to synchronize user presence:", error?.message);
        }
      }
    };

    synchronizePresence();

    // ==================== Cleanup ====================

    return () => {
      isCancelled = true;
    };
  }, [enabled, isConnected, userIdsKey, dispatch]);
};
