import { Loader2, MessageSquare, ArrowDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";

import MessageBubble from "../MessageBubble/MessageBubble";

const MessageList = ({
  messages = [],
  isGroup = false,
  isLoading = false,
  isFetching = false,
  isError = false,
  error,
  onRetry,
  canSendMessages = false,

  // Scroll props
  scrollRef,
  onScroll,
  hasNewMessages = false,
  onScrollToBottom,

  // Pagination props
  hasMore = false,
  isLoadingOlder = false,
  isRefreshingHistory = false,
  historyError,
  onLoadOlder,
  onRetryHistory,

  // Message actions
  onReply,
  onEdit,
  onDelete,

  // Message action permissions
  canReply = false,
  canEdit = false,
  canDelete = false,
  actionsDisabled = false,
}) => {
  // ==================== Derived State ====================

  const isPaginationDisabled =
    isLoadingOlder || isRefreshingHistory || isFetching;

  // ==================== Loading State ====================

  if (isLoading || (isFetching && !messages.length && !isError)) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-6 animate-spin text-indigo-600" />

          <p className="text-xs text-slate-500">Loading messages...</p>
        </div>
      </div>
    );
  }

  // ==================== Error State ====================

  if (isError) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-slate-50 p-5 text-center">
        <p role="alert" className="text-sm text-destructive">
          {error?.data?.message || "Failed to load messages"}
        </p>

        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={onRetry}
          >
            {isFetching ? "Retrying..." : "Retry"}
          </Button>
        )}
      </div>
    );
  }

  // ==================== Empty State ====================

  if (!messages.length) {
    return (
      <div
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col items-center justify-center bg-slate-50 p-5 text-center"
      >
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-indigo-50">
          <MessageSquare className="size-8 text-indigo-500" />
        </div>

        <h3 className="text-sm font-semibold text-slate-900">
          No messages yet
        </h3>

        <p className="mt-1 max-w-xs text-xs text-slate-500">
          {canSendMessages
            ? "Start the conversation when you're ready."
            : "There are no previous messages."}
        </p>
      </div>
    );
  }

  // ==================== Render Pagination ====================

  const renderPagination = () => {
    // Pagination error
    if (historyError) {
      return (
        <div className="flex flex-col items-center gap-2 py-3">
          <p role="alert" className="text-center text-xs text-red-600">
            {historyError?.data?.message ||
              historyError?.message ||
              "Unable to load message history"}
          </p>

          {onRetryHistory && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPaginationDisabled}
              onClick={onRetryHistory}
            >
              Retry
            </Button>
          )}
        </div>
      );
    }

    // Loading older messages
    if (isLoadingOlder) {
      return (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-3"
        >
          <Loader2 className="size-4 animate-spin text-indigo-600" />

          <span className="text-xs text-slate-500">
            Loading older messages...
          </span>
        </div>
      );
    }

    // Load older messages button
    if (hasMore && onLoadOlder) {
      return (
        <div className="flex justify-center py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPaginationDisabled}
            onClick={onLoadOlder}
            className="gap-2 rounded-full text-xs"
          >
            {isRefreshingHistory ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ChevronUp className="size-4" />
            )}

            {isRefreshingHistory
              ? "Updating history..."
              : "Load older messages"}
          </Button>
        </div>
      );
    }

    // History beginning
    return (
      <div className="flex items-center justify-center gap-3 py-4">
        <div className="h-px max-w-16 flex-1 bg-slate-200" />

        <p className="text-center text-[11px] text-slate-400">
          Beginning of conversation
        </p>

        <div className="h-px max-w-16 flex-1 bg-slate-200" />
      </div>
    );
  };

  // ==================== Message History ====================

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50">
      {/* Scrollable Message Area */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        aria-label="Message history"
        className="min-h-0 flex-1 overflow-y-auto p-4 md:p-5 [overflow-anchor:none]"
      >
        <div className="flex min-h-full flex-col justify-end gap-3">
          {/* Older Messages Pagination */}
          {renderPagination()}

          {/* Message List */}
          {messages.map((message) => (
            <div key={message._id} data-message-id={String(message._id)}>
              <MessageBubble
                message={message}
                isGroup={isGroup}
                // Message actions
                onReply={onReply}
                onEdit={onEdit}
                onDelete={onDelete}
                // Message action permissions
                canReply={canReply}
                canEdit={canEdit}
                canDelete={canDelete}
                // Mutation state
                actionsDisabled={actionsDisabled}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Floating New Messages Button */}
      {hasNewMessages && onScrollToBottom && (
        <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
          <Button
            type="button"
            size="sm"
            onClick={onScrollToBottom}
            className="
              gap-2 rounded-full
              bg-indigo-600 px-4 text-white
              shadow-lg transition-colors
              hover:bg-indigo-700
            "
          >
            <ArrowDown className="size-4" />
            New Messages
          </Button>
        </div>
      )}
    </div>
  );
};

export default MessageList;
