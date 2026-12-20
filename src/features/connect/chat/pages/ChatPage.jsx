import { useParams, useNavigate } from "react-router-dom";

import { useSelector } from "react-redux";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import ChatHeader from "../components/ChatHeader/ChatHeader";
import MessageList from "../components/MessageList/MessageList";
import MessageComposer from "../components/MessageComposer/MessageComposer";

import { useConversationRoom } from "../hooks/useConversationRoom";
import { useSendMessage } from "../hooks/useSendMessage";
import { useMessageScroll } from "../hooks/useMessageScroll";

import {
  useGetConversationDetailsQuery,
  useGetMessagesQuery,
} from "../services/chatApi";

import {
  CHAT_PAGINATION,
  CONVERSATION_TYPE,
} from "../constants/chat.constants";

import { selectIsUserOnline } from "../store/chatSlice";

const CHAT_PATH = "/dashboard/connect/chat";

const EMPTY_MESSAGES = [];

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
    {
      conversationId,
    },
    {
      skip: !conversationId,
    },
  );

  const conversation = conversationResponse?.data;

  // ==================== Fetch Messages ====================

  const {
    currentData: messagesResponse,
    isLoading: isMessagesLoading,
    isFetching: isMessagesFetching,
    isError: isMessagesError,
    error: messagesError,
    refetch: refetchMessages,
  } = useGetMessagesQuery(
    {
      conversationId,
      limit: CHAT_PAGINATION.MESSAGES_LIMIT,
      cursor: null,
    },
    {
      skip: !conversationId || !conversation || isConversationError,
    },
  );

  const messages = messagesResponse?.data || EMPTY_MESSAGES;

  // ==================== Derived State ====================

  const isGroup = conversation?.type === CONVERSATION_TYPE.GROUP;

  const participantId = conversation?.participant?._id;

  const isOnline = useSelector((state) =>
    selectIsUserOnline(state, isGroup ? null : participantId),
  );

  const canSendMessages = conversation?.permissions?.canSendMessages === true;

  // ==================== Conversation Room ====================

  const { isConnected, isRoomJoined, isJoining, roomError, retryJoin } =
    useConversationRoom(conversationId, {
      enabled: canSendMessages && !isConversationError,
    });

  // ==================== Send Message ====================

  const isMessagingEnabled =
    canSendMessages && !isConversationError && isConnected && isRoomJoined;

  const { sendMessage } = useSendMessage(conversationId, {
    enabled: isMessagingEnabled,
  });

  // ==================== Message Scroll ====================

  const { scrollRef, handleScroll, scrollToBottom, hasNewMessages } =
    useMessageScroll({
      conversationId,

      messages,

      isReady:
        Boolean(conversation) &&
        Boolean(messagesResponse) &&
        !isConversationError &&
        !isMessagesError &&
        !isMessagesLoading &&
        !(isMessagesFetching && !messages.length),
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
        scrollRef={scrollRef}
        onScroll={handleScroll}
        hasNewMessages={hasNewMessages}
        onScrollToBottom={scrollToBottom}
      />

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
          onSend={sendMessage}
          disabled={isComposerDisabled}
          disabledReason={getComposerDisabledReason()}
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
