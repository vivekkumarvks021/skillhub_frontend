import { Loader2, MessageSquare, ArrowDown } from "lucide-react";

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
}) => {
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

  // ==================== Message History ====================

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50">
      {/* Scrollable Message Area */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        aria-label="Message history"
        className="min-h-0 flex-1 overflow-y-auto p-4 md:p-5"
      >
        <div className="flex min-h-full flex-col justify-end gap-3">
          {messages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              isGroup={isGroup}
            />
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
