import { chatApi } from "../services/chatApi";

const BATCH_SIZE = 50;

// ==================== Pending Delivery Synchronization ====================

export const createPendingDeliverySync = ({ dispatch, enqueueDelivery }) => {
  let activeRun = null;

  // ==================== Stop Synchronization ====================

  const stop = () => {
    const previousRun = activeRun;

    activeRun = null;

    previousRun?.request?.abort();
  };

  // ==================== Synchronize Pending Deliveries ====================

  const synchronize = async (run) => {
    let cursor = null;

    while (activeRun === run) {
      // 1. Fetch pending deliveries
      const request = dispatch(
        chatApi.endpoints.getPendingMessageDeliveries.initiate(
          {
            limit: BATCH_SIZE,
            cursor,
          },
          {
            subscribe: false,
            forceRefetch: true,
          },
        ),
      );

      run.request = request;

      let response;

      try {
        response = await request.unwrap();
      } finally {
        run.request = null;
      }

      // 2. Ignore response if session has changed
      if (activeRun !== run) {
        return;
      }

      const deliveries = response?.data;

      const pagination = response?.pagination;

      if (!Array.isArray(deliveries) || !pagination) {
        throw new Error("Invalid pending delivery response");
      }

      // 3. Add pending messages to background queue
      for (const delivery of deliveries) {
        if (activeRun !== run) {
          return;
        }

        if (
          !delivery.conversationId ||
          !delivery.messageId ||
          !delivery.senderId
        ) {
          continue;
        }

        // Ignore own messages
        if (String(delivery.senderId) === run.userId) {
          continue;
        }

        enqueueDelivery({
          conversationId: delivery.conversationId,

          messageId: delivery.messageId,

          message: {
            sender: delivery.senderId,
          },
        });
      }

      // 4. Stop when all pages have been fetched
      if (!pagination.hasMore) {
        return;
      }

      // 5. Prevent invalid or repeated cursor
      if (
        typeof pagination.nextCursor !== "string" ||
        !pagination.nextCursor ||
        pagination.nextCursor === cursor
      ) {
        throw new Error("Invalid pending delivery cursor");
      }

      // 6. Move to next page
      cursor = pagination.nextCursor;
    }
  };

  // ==================== Start Synchronization ====================

  const start = (userId) => {
    if (!userId) {
      return;
    }

    const normalizedUserId = String(userId);

    // Prevent duplicate synchronization for same user
    if (activeRun?.userId === normalizedUserId) {
      return activeRun.promise;
    }

    // Stop any previous synchronization
    stop();

    const run = {
      userId: normalizedUserId,

      request: null,

      promise: null,
    };

    activeRun = run;

    run.promise = synchronize(run)
      .catch((error) => {
        // Ignore errors from cancelled or outdated sessions
        if (activeRun !== run) {
          return;
        }

        console.error("Pending delivery synchronization failed:", error);
      })
      .finally(() => {
        if (activeRun === run) {
          activeRun = null;
        }
      });

    return run.promise;
  };

  // ==================== Public Methods ====================

  return {
    start,
    stop,
  };
};
