import { useState, useRef, useEffect, useCallback } from "react";

import { useDispatch } from "react-redux";

import { chatApi, useGetMessagesQuery } from "../services/chatApi";

import { CHAT_PAGINATION } from "../constants/chat.constants";

const EMPTY_MESSAGES = [];

const INITIAL_OPERATION = {
  type: null,
  error: null,
  errorType: null,
};

// ==================== Merge Messages ====================

const mergeMessages = (olderMessages, newerMessages) => {
  const messageMap = new Map();

  [...olderMessages, ...newerMessages].forEach((message) => {
    messageMap.set(String(message._id), message);
  });

  return Array.from(messageMap.values());
};

// ==================== Conversation Messages Hook ====================

export const useConversationMessages = (
  conversationId,
  { enabled = true, membershipKey = "" } = {},
) => {
  const dispatch = useDispatch();

  const limit = CHAT_PAGINATION.MESSAGES_LIMIT;

  const scope = `${conversationId || ""}:${membershipKey}`;

  // ==================== Local State ====================

  const [history, setHistory] = useState(null);

  const [operation, setOperation] = useState(INITIAL_OPERATION);

  // ==================== References ====================

  const historyRef = useRef(null);

  const operationRef = useRef(null);

  const requestVersionRef = useRef(0);

  // ==================== Fetch Latest Messages ====================

  const {
    currentData: latestResponse,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    fulfilledTimeStamp,
  } = useGetMessagesQuery(
    {
      conversationId,
      limit,
      cursor: null,
    },
    {
      skip: !conversationId || !enabled,
    },
  );

  // ==================== Update History ====================

  const commitHistory = useCallback((nextHistory) => {
    historyRef.current = nextHistory;

    setHistory(nextHistory);
  }, []);

  // ==================== Cancel Pending Operation ====================

  const cancelOperation = useCallback(() => {
    requestVersionRef.current += 1;

    operationRef.current = null;
  }, []);

  // ==================== Reset On Conversation Change ====================

  useEffect(() => {
    cancelOperation();

    commitHistory(null);

    setOperation(INITIAL_OPERATION);

    return cancelOperation;
  }, [scope, enabled, cancelOperation, commitHistory]);

  // ==================== Fetch Single Older Page ====================

  const fetchOlderPage = useCallback(
    async (cursor) => {
      return dispatch(
        chatApi.endpoints.getMessages.initiate(
          {
            conversationId,
            limit,
            cursor,
          },
          {
            subscribe: false,
            forceRefetch: true,
          },
        ),
      ).unwrap();
    },
    [conversationId, limit, dispatch],
  );

  // ==================== Current Visible History ====================

  const currentHistory = enabled && history?.scope === scope ? history : null;

  const messages = enabled
    ? currentHistory?.messages || latestResponse?.data || EMPTY_MESSAGES
    : EMPTY_MESSAGES;

  const pagination = enabled
    ? currentHistory?.pagination || latestResponse?.pagination
    : null;

  const hasMore = pagination?.hasMore === true;

  const nextCursor = pagination?.nextCursor || null;

  // ==================== Load Older Messages ====================

  const loadOlderMessages = useCallback(async () => {
    if (
      !enabled ||
      !conversationId ||
      isFetching ||
      isError ||
      operationRef.current ||
      operation.errorType === "refresh" ||
      !hasMore ||
      !nextCursor
    ) {
      return;
    }

    const requestVersion = ++requestVersionRef.current;

    operationRef.current = "older";

    setOperation({
      type: "older",
      error: null,
      errorType: null,
    });

    try {
      const response = await fetchOlderPage(nextCursor);

      // Ignore response after conversation changes
      if (requestVersionRef.current !== requestVersion) {
        return;
      }

      const olderMessages = response?.data || [];

      const olderPagination = response?.pagination;

      commitHistory({
        scope,

        messages: mergeMessages(olderMessages, messages),

        pagination: {
          hasMore: olderPagination?.hasMore === true,
          nextCursor: olderPagination?.nextCursor || null,
        },
      });

      setOperation(INITIAL_OPERATION);
    } catch (error) {
      if (requestVersionRef.current !== requestVersion) {
        return;
      }

      setOperation({
        type: null,
        error,
        errorType: "older",
      });
    } finally {
      if (requestVersionRef.current === requestVersion) {
        operationRef.current = null;
      }
    }
  }, [
    enabled,
    conversationId,
    isFetching,
    isError,
    operation.errorType,
    hasMore,
    nextCursor,
    fetchOlderPage,
    commitHistory,
    messages,
    scope,
  ]);

  // ==================== Synchronize Loaded History ====================

  useEffect(() => {
    cancelOperation();

    if (!enabled || !conversationId || !latestResponse || isError) {
      setOperation(INITIAL_OPERATION);

      return;
    }

    const previousHistory = historyRef.current;

    // Latest page is sufficient until older messages are loaded
    if (!previousHistory || previousHistory.scope !== scope) {
      setOperation(INITIAL_OPERATION);

      return;
    }

    const requestVersion = ++requestVersionRef.current;

    operationRef.current = "refresh";

    setOperation({
      type: "refresh",
      error: null,
      errorType: null,
    });

    const synchronizeHistory = async () => {
      try {
        const previousOldestId = previousHistory.messages[0]?._id;

        let mergedMessages = latestResponse.data || [];

        let currentPagination = latestResponse.pagination;

        const visitedCursors = new Set();

        // Refresh pages until previously loaded history is covered
        while (
          previousOldestId &&
          !mergedMessages.some(
            (message) => String(message._id) === String(previousOldestId),
          ) &&
          currentPagination?.hasMore
        ) {
          if (requestVersionRef.current !== requestVersion) {
            return;
          }

          const cursor = currentPagination.nextCursor;

          if (!cursor || visitedCursors.has(cursor)) {
            throw new Error("Invalid message pagination cursor");
          }

          visitedCursors.add(cursor);

          const response = await fetchOlderPage(cursor);

          if (requestVersionRef.current !== requestVersion) {
            return;
          }

          mergedMessages = mergeMessages(response?.data || [], mergedMessages);

          currentPagination = response?.pagination;
        }

        // Preserve previously loaded oldest message boundary
        const oldestIndex = mergedMessages.findIndex(
          (message) => String(message._id) === String(previousOldestId),
        );

        const hasAdditionalOlderMessages = oldestIndex > 0;

        if (hasAdditionalOlderMessages) {
          mergedMessages = mergedMessages.slice(oldestIndex);
        }

        const moreMessagesAvailable =
          hasAdditionalOlderMessages || currentPagination?.hasMore === true;

        if (requestVersionRef.current !== requestVersion) {
          return;
        }

        commitHistory({
          scope,

          messages: mergedMessages,

          pagination: {
            hasMore: moreMessagesAvailable,

            nextCursor:
              moreMessagesAvailable && mergedMessages.length
                ? String(mergedMessages[0]._id)
                : null,
          },
        });

        setOperation(INITIAL_OPERATION);
      } catch (error) {
        if (requestVersionRef.current !== requestVersion) {
          return;
        }

        setOperation({
          type: null,
          error,
          errorType: "refresh",
        });
      } finally {
        if (requestVersionRef.current === requestVersion) {
          operationRef.current = null;
        }
      }
    };

    synchronizeHistory();

    return cancelOperation;
  }, [
    conversationId,
    enabled,
    scope,
    latestResponse,
    fulfilledTimeStamp,
    isError,
    fetchOlderPage,
    cancelOperation,
    commitHistory,
  ]);

  // ==================== Retry History Operation ====================

  const retryHistory = useCallback(() => {
    if (operation.errorType === "refresh") {
      return refetch();
    }

    return loadOlderMessages();
  }, [operation.errorType, refetch, loadOlderMessages]);

  // ==================== Return ====================

  return {
    messages,

    isLoading,
    isFetching,
    isError,
    error,

    hasMore,
    nextCursor,

    isLoadingOlder: operation.type === "older",

    isRefreshingHistory: operation.type === "refresh",

    historyError: operation.error,

    isReady: enabled && Boolean(latestResponse) && !isError,

    loadOlderMessages,
    retryHistory,
    refetch,
  };
};
