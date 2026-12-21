import { useState } from "react";

import {
  Archive,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { useGetMyConversationsQuery } from "../../services/chatApi";

import {
  CHAT_PAGINATION,
  CONVERSATION_TYPE,
} from "../../constants/chat.constants";

import { usePresenceSnapshot } from "../../hooks/usePresenceSnapshot";

import ConversationItem from "../ConversationItem/ConversationItem";

// ==================== Conversation List Skeleton ====================

const ConversationListSkeleton = () => {
  return (
    <div className="space-y-1">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center gap-3 px-4 py-3.5"
        >
          <div className="h-12 w-12 shrink-0 rounded-full bg-slate-200" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-3/5 rounded bg-slate-200" />

            <div className="h-2.5 w-4/5 rounded bg-slate-100" />
          </div>

          <div className="h-2.5 w-8 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
};

// ==================== Conversation List ====================

const ConversationList = ({
  currentUserId,
  selectedConversationId,
  onSelect,
}) => {
  // ==================== Local State ====================

  const [page, setPage] = useState(CHAT_PAGINATION.DEFAULT_PAGE);

  const [archived, setArchived] = useState(false);

  // ==================== Fetch Conversations ====================

  const {
    currentData,
    isLoading,
    isFetching,
    isError,
    isUninitialized,
    error,
    refetch,
  } = useGetMyConversationsQuery(
    {
      page,
      limit: CHAT_PAGINATION.CONVERSATIONS_LIMIT,
      archived,
    },
    {
      skip: !currentUserId,
    },
  );

  // ==================== Derived State ====================

  const conversations = currentData?.data || [];

  const pagination = currentData?.pagination;

  const showSkeleton =
    isUninitialized || isLoading || (isFetching && !currentData);

  // ==================== Presence Synchronization ====================

  const participantIds = conversations
    .filter(
      (conversation) =>
        conversation.type === CONVERSATION_TYPE.DIRECT &&
        conversation.participant?._id,
    )
    .map((conversation) => conversation.participant._id);

  usePresenceSnapshot(participantIds, {
    enabled: Boolean(currentUserId) && !showSkeleton && !isError,
  });

  // ==================== Filter Handler ====================

  const handleArchiveFilter = (value) => {
    setArchived(value);

    setPage(CHAT_PAGINATION.DEFAULT_PAGE);
  };

  // ==================== Pagination Handlers ====================

  const handlePreviousPage = () => {
    setPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    if (!pagination?.hasNextPage) {
      return;
    }

    setPage((prev) => prev + 1);
  };

  // ==================== Render Conversations ====================

  const renderConversations = () => {
    // Loading State
    if (showSkeleton) {
      return <ConversationListSkeleton />;
    }

    // Error State
    if (isError) {
      return (
        <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
          <p role="alert" className="text-sm text-destructive">
            {error?.data?.message || "Failed to load conversations"}
          </p>

          <Button size="sm" variant="outline" onClick={refetch}>
            Retry
          </Button>
        </div>
      );
    }

    // Empty State
    if (!conversations.length) {
      return (
        <div className="flex flex-col items-center px-5 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
            {archived ? (
              <Archive className="h-5 w-5 text-slate-500" />
            ) : (
              <MessageSquare className="h-5 w-5 text-slate-500" />
            )}
          </div>

          <h3 className="text-sm font-semibold text-slate-800">
            {archived ? "No archived conversations" : "No conversations yet"}
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            {archived
              ? "Archived chats will appear here."
              : "Start messaging someone from your connections."}
          </p>
        </div>
      );
    }

    // Conversation List
    return conversations.map((conversation) => (
      <ConversationItem
        key={conversation._id}
        conversation={conversation}
        currentUserId={currentUserId}
        isSelected={String(conversation._id) === String(selectedConversationId)}
        onSelect={onSelect}
      />
    ));
  };

  // ==================== UI ====================

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Conversation Filters */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={!archived}
            onClick={() => handleArchiveFilter(false)}
            className={`
              rounded-md px-3 py-1.5 text-xs font-medium
              transition-colors
              ${
                !archived
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100"
              }
            `}
          >
            All
          </button>

          <button
            type="button"
            aria-pressed={archived}
            onClick={() => handleArchiveFilter(true)}
            className={`
              flex items-center gap-1.5 rounded-md
              px-3 py-1.5 text-xs font-medium
              transition-colors
              ${
                archived
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100"
              }
            `}
          >
            <Archive className="h-3.5 w-3.5" />
            Archived
          </button>
        </div>

        {/* Background Fetching Indicator */}
        {isFetching && currentData && (
          <Loader2
            aria-label="Refreshing conversations"
            className="h-3.5 w-3.5 animate-spin text-indigo-500"
          />
        )}
      </div>

      {/* Scrollable Conversation List */}
      <div aria-busy={isFetching} className="min-h-0 flex-1 overflow-y-auto">
        {renderConversations()}
      </div>

      {/* Pagination */}
      {!showSkeleton &&
        !isError &&
        pagination &&
        (pagination.totalPages > 1 || page > 1) && (
          <div className="flex shrink-0 items-center justify-between gap-2 border-t px-3 py-2.5">
            <span className="text-xs text-slate-500">
              Page {page} of {Math.max(1, pagination.totalPages)}
            </span>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7"
                aria-label="Previous page"
                disabled={page <= 1 || isFetching}
                onClick={handlePreviousPage}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7"
                aria-label="Next page"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={handleNextPage}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
    </div>
  );
};

export default ConversationList;
