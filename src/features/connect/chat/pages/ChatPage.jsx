import { useParams, useNavigate } from "react-router-dom";

import { useSelector } from "react-redux";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import ChatHeader from "../components/ChatHeader/ChatHeader";
import MessageList from "../components/MessageList/MessageList";
import MessageComposer from "../components/MessageComposer/MessageComposer";
import TypingIndicator from "../components/TypingIndicator/TypingIndicator";

import { useConversationRoom } from "../hooks/useConversationRoom";
import { useSendMessage } from "../hooks/useSendMessage";
import { useMessageScroll } from "../hooks/useMessageScroll";
import { useConversationMessages } from "../hooks/useConversationMessages";
import { useMessageReceipts } from "../hooks/useMessageReceipts";
import { useMarkConversationAsRead } from "../hooks/useMarkConversationAsRead";
import { useTypingEmitter } from "../hooks/useTypingEmitter";
import { useTypingUsers } from "../hooks/useTypingUsers";
import { usePresenceSnapshot } from "../hooks/usePresenceSnapshot";

import { useGetConversationDetailsQuery } from "../services/chatApi";

import {
  CONVERSATION_TYPE,
  CHAT_ATTACHMENT_POLICY,
} from "../constants/chat.constants";

import { selectIsUserOnline } from "../store/chatSlice";

const CHAT_PATH = "/dashboard/connect/chat";

// ==================== Chat Page ====================

const ChatPage = () => {
  const { conversationId } = useParams();

  const navigate = useNavigate();

  // ==================== Fetch Conversation Details ====================

  const {
    currentData: conversationResponse,
    isLoading: isConversationLoading,
    isFetching: isConversationFetching,
    isError: isConversationError,
    error: conversationError,
    refetch: refetchConversation,
  } = useGetConversationDetailsQuery(
    { conversationId },
    {
      skip: !conversationId,
    },
  );

  const conversation = conversationResponse?.data;

  // ==================== Fetch Conversation Messages ====================

  const {
    messages,

    isLoading: isMessagesLoading,
    isFetching: isMessagesFetching,
    isError: isMessagesError,
    error: messagesError,

    hasMore,
    isLoadingOlder,
    isRefreshingHistory,
    historyError,
    isReady: isMessagesReady,

    loadOlderMessages,
    retryHistory,
    refetch: refetchMessages,
  } = useConversationMessages(conversationId, {
    enabled: Boolean(conversation) && !isConversationError,

    membershipKey: conversation?.joinedAt || "",
  });

  // ==================== Derived State ====================

  const isGroup = conversation?.type === CONVERSATION_TYPE.GROUP;

  const participantId = conversation?.participant?._id;

  const canSendMessages = conversation?.permissions?.canSendMessages === true;

  // ==================== Presence Synchronization ====================

  usePresenceSnapshot(participantId ? [String(participantId)] : [], {
    enabled:
      Boolean(conversation) &&
      !isGroup &&
      canSendMessages &&
      !isConversationError,
  });

  const isOnline = useSelector((state) =>
    selectIsUserOnline(state, isGroup ? null : participantId),
  );

  // ==================== Conversation Room ====================

  const { isConnected, isRoomJoined, isJoining, roomError, retryJoin } =
    useConversationRoom(conversationId, {
      enabled: canSendMessages && !isConversationError,
    });

  // ==================== Send Message ====================

  const isMessagingEnabled =
    canSendMessages && !isConversationError && isConnected && isRoomJoined;

  const {
    sendMessage,

    // NEW: Send messages with attachments
    sendMessageWithAttachments,

    // NEW: Attachment upload state
    isUploading,
    uploadProgress,
  } = useSendMessage(conversationId, {
    enabled: isMessagingEnabled,
  });

  // ==================== Typing Emitter ====================

  const { notifyTyping, stopTyping } = useTypingEmitter(conversationId, {
    enabled: isMessagingEnabled,
  });

  // ==================== Active Typing Users ====================

  const { typingUsers } = useTypingUsers(conversation, {
    enabled: isMessagingEnabled,
  });

  // ==================== Receipt Permission ====================

  const isReceiptEnabled =
    isMessagingEnabled && isMessagesReady && !isMessagesError;

  // ==================== Delivery Receipts ====================

  useMessageReceipts(conversationId, {
    messages,

    enabled: isReceiptEnabled,

    membershipKey: conversation?.joinedAt || "",
  });

  // ==================== Message Scroll ====================

  const { scrollRef, handleScroll, scrollToBottom, hasNewMessages } =
    useMessageScroll({
      conversationId,

      messages,

      isReady:
        isMessagesReady &&
        !isConversationError &&
        !isMessagesLoading &&
        !(isMessagesFetching && !messages.length),
    });

  // ==================== Read Receipts ====================

  useMarkConversationAsRead(conversationId, {
    messages,

    scrollRef,

    enabled: isReceiptEnabled,

    membershipKey: conversation?.joinedAt || "",
  });

  // ==================== Composer Status ====================

  const isComposerDisabled = !isMessagingEnabled;

  const getComposerDisabledReason = () => {
    if (!isConnected) {
      return "Connecting to messaging server...";
    }

    if (roomError) {
      return "Unable to join this conversation.";
    }

    if (isJoining || !isRoomJoined) {
      return "Joining conversation...";
    }

    return "";
  };

  // ==================== Conversation Loading ====================

  if (isConversationLoading || (isConversationFetching && !conversation)) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="size-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  // ==================== Conversation Error ====================

  if (isConversationError || !conversation) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center">
        <h2 className="font-semibold text-slate-900">
          Conversation unavailable
        </h2>

        <p className="text-sm text-slate-500">
          {conversationError?.data?.message ||
            "Unable to load this conversation."}
        </p>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(CHAT_PATH)}
          >
            Back to chats
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={refetchConversation}
            disabled={isConversationFetching}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // ==================== UI ====================

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Chat Header */}
      <ChatHeader conversation={conversation} isOnline={isOnline} />

      {/* Message History */}
      <MessageList
        messages={messages}
        isGroup={isGroup}
        isLoading={isMessagesLoading}
        isFetching={isMessagesFetching}
        isError={isMessagesError}
        error={messagesError}
        onRetry={refetchMessages}
        canSendMessages={canSendMessages}
        // Scroll
        scrollRef={scrollRef}
        onScroll={handleScroll}
        hasNewMessages={hasNewMessages}
        onScrollToBottom={scrollToBottom}
        // Pagination
        hasMore={hasMore}
        isLoadingOlder={isLoadingOlder}
        isRefreshingHistory={isRefreshingHistory}
        historyError={historyError}
        onLoadOlder={loadOlderMessages}
        onRetryHistory={retryHistory}
      />

      {/* Typing Indicator */}
      {isMessagingEnabled && <TypingIndicator typingUsers={typingUsers} />}

      {/* Conversation Room Error */}
      {canSendMessages && roomError && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-red-200 bg-red-50 px-4 py-3">
          <p role="alert" className="text-xs text-red-600">
            {roomError?.data?.message ||
              roomError?.message ||
              "Unable to join conversation"}
          </p>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!isConnected || isJoining}
            onClick={retryJoin}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Message Composer */}
      {canSendMessages ? (
        <MessageComposer
          key={conversationId}
          // Message actions
          onSend={sendMessage}
          onSendWithAttachments={sendMessageWithAttachments}
          // Attachment configuration
          attachmentPolicy={CHAT_ATTACHMENT_POLICY}
          // Upload state
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          // Composer status
          disabled={isComposerDisabled}
          disabledReason={getComposerDisabledReason()}
          // Typing callbacks
          onTypingChange={notifyTyping}
          onStopTyping={stopTyping}
        />
      ) : (
        <div className="shrink-0 border-t bg-slate-100 p-4 text-center">
          <p className="text-sm text-slate-600">
            You can view previous messages, but sending new messages is
            unavailable.
          </p>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
