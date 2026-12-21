import { useState, useEffect } from "react";

import { useParams, useNavigate } from "react-router-dom";

import { useSelector } from "react-redux";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import CommonDialog from "@/components/common/CommonDialog";

import ChatHeader from "../components/ChatHeader/ChatHeader";
import MessageList from "../components/MessageList/MessageList";
import MessageComposer from "../components/MessageComposer/MessageComposer";
import TypingIndicator from "../components/TypingIndicator/TypingIndicator";

import { useConversationRoom } from "../hooks/useConversationRoom";
import { useSendMessage } from "../hooks/useSendMessage";
import { useMessageMutations } from "../hooks/useMessageMutations";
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

  // ==================== Reply State ====================

  const [replySelection, setReplySelection] = useState(null);

  // ==================== Edit / Delete State ====================

  const [editSelection, setEditSelection] = useState(null);

  const [deleteSelection, setDeleteSelection] = useState(null);

  const [deleteError, setDeleteError] = useState(null);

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

  const membershipKey = conversation?.joinedAt || "";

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

    membershipKey,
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

  // ==================== Messaging Permission ====================

  const isMessagingEnabled =
    canSendMessages && !isConversationError && isConnected && isRoomJoined;

  // ==================== Send Message ====================

  const {
    sendMessage,

    sendMessageWithAttachments,

    isUploading,

    uploadProgress,
  } = useSendMessage(conversationId, {
    enabled: isMessagingEnabled,
  });

  // ==================== Typing Emitter ====================

  const { notifyTyping, stopTyping } = useTypingEmitter(conversationId, {
    enabled: isMessagingEnabled,
  });

  // ==================== Message Mutations ====================

  const { editMessage, deleteMessage, isUpdating, isDeleting, isMutating } =
    useMessageMutations(conversationId, {
      enabled: isMessagingEnabled,
    });

  // ==================== Selection Validation ====================

  const belongsToConversation = (selection) =>
    Boolean(selection) &&
    selection.conversationId === conversationId &&
    selection.membershipKey === membershipKey;

  // ==================== Selected Edit Message ====================

  // Preserve original updatedAt for optimistic concurrency
  const editingMessage = belongsToConversation(editSelection)
    ? editSelection.message
    : null;

  // ==================== Selected Delete Message ====================

  const deletingMessage = belongsToConversation(deleteSelection)
    ? deleteSelection.message
    : null;

  const activeDeleteError =
    deleteError && deleteError.selection === deleteSelection
      ? deleteError.message
      : "";

  // ==================== Message Ownership Validation ====================

  const canSelectOwnMessage = (message) =>
    isMessagingEnabled &&
    !isMutating &&
    !isUploading &&
    Boolean(message?._id) &&
    message.isMine === true &&
    !message.isDeleted &&
    typeof message.updatedAt === "string" &&
    !Number.isNaN(Date.parse(message.updatedAt)) &&
    String(message.conversation) === String(conversationId);

  // ==================== Handle Edit ====================

  const handleEdit = (message) => {
    if (!canSelectOwnMessage(message) || deletingMessage) {
      return;
    }

    // Stop typing before entering edit mode
    stopTyping();

    setEditSelection({
      conversationId,

      membershipKey,

      message,
    });
  };

  // ==================== Cancel Edit ====================

  const handleCancelEdit = () => {
    if (isUpdating) return;

    setEditSelection(null);
  };

  // ==================== Update Message ====================

  const handleUpdateMessage = async (content) => {
    if (!editingMessage || !isMessagingEnabled) {
      throw new Error("Message editing is unavailable.");
    }

    const currentSelection = editSelection;

    const result = await editMessage({
      messageId: editingMessage._id,

      content,

      expectedUpdatedAt: editingMessage.updatedAt,
    });

    // Clear edit selection only after successful update
    setEditSelection((previous) =>
      previous === currentSelection ? null : previous,
    );

    return result;
  };

  // ==================== Handle Delete ====================

  const handleDelete = (message) => {
    if (!canSelectOwnMessage(message)) {
      return;
    }

    setDeleteError(null);

    setDeleteSelection({
      conversationId,

      membershipKey,

      message,
    });
  };

  // ==================== Cancel Delete ====================

  const handleCancelDelete = () => {
    if (isDeleting) return;

    setDeleteSelection(null);

    setDeleteError(null);
  };

  // ==================== Confirm Delete ====================

  const handleConfirmDelete = async () => {
    if (!deletingMessage || !isMessagingEnabled || isMutating) {
      return;
    }

    const currentSelection = deleteSelection;

    setDeleteError(null);

    try {
      await deleteMessage({
        messageId: deletingMessage._id,

        expectedUpdatedAt: deletingMessage.updatedAt,
      });

      // Close delete confirmation after success
      setDeleteSelection((previous) =>
        previous === currentSelection ? null : previous,
      );

      const matchesDeletedMessage = (selection) =>
        belongsToConversation(selection) &&
        String(selection.message._id) === String(deletingMessage._id);

      // Clear edit selection if selected message was deleted
      setEditSelection((previous) =>
        matchesDeletedMessage(previous) ? null : previous,
      );

      // Clear reply selection if original message was deleted
      setReplySelection((previous) =>
        matchesDeletedMessage(previous) ? null : previous,
      );
    } catch (error) {
      setDeleteError({
        selection: currentSelection,

        message:
          error?.data?.message || error?.message || "Unable to delete message.",
      });
    }
  };

  // ==================== Selected Reply Message ====================

  const replyToMessage = belongsToConversation(replySelection)
    ? messages.find((message) => message._id === replySelection.message._id) ||
      replySelection.message
    : null;

  // ==================== Clear Selections On Conversation Change ====================

  useEffect(() => {
    setReplySelection(null);

    setEditSelection(null);

    setDeleteSelection(null);

    setDeleteError(null);
  }, [conversationId, membershipKey]);

  // ==================== Handle Reply ====================

  const handleReply = (message) => {
    if (
      !isMessagingEnabled ||
      isMutating ||
      isUploading ||
      editingMessage ||
      deletingMessage ||
      !message?._id ||
      message.isDeleted ||
      String(message.conversation) !== String(conversationId)
    ) {
      return;
    }

    setReplySelection({
      conversationId,

      membershipKey,

      message,
    });
  };

  // ==================== Cancel Reply ====================

  const handleCancelReply = () => {
    setReplySelection(null);
  };

  // ==================== Send Text Message ====================

  const handleSendMessage = async (content) => {
    if (editingMessage) {
      throw new Error("Finish or cancel editing before sending a new message.");
    }

    // Prevent replying to deleted messages
    if (replyToMessage?.isDeleted) {
      throw new Error("Original message was deleted. Please cancel the reply.");
    }

    const currentReply = replySelection;

    const result = await sendMessage(content, {
      replyTo: replyToMessage?._id || null,
    });

    // Clear reply selection after successful send
    setReplySelection((previous) =>
      previous === currentReply ? null : previous,
    );

    return result;
  };

  // ==================== Send Message With Attachments ====================

  const handleSendWithAttachments = async (content, files) => {
    if (editingMessage) {
      throw new Error("Finish or cancel editing before sending a new message.");
    }

    // Prevent replying to deleted messages
    if (replyToMessage?.isDeleted) {
      throw new Error("Original message was deleted. Please cancel the reply.");
    }

    const currentReply = replySelection;

    const result = await sendMessageWithAttachments(content, files, {
      replyTo: replyToMessage?._id || null,
    });

    // Clear reply selection after successful send
    setReplySelection((previous) =>
      previous === currentReply ? null : previous,
    );

    return result;
  };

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

    membershipKey,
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

    membershipKey,
  });

  // ==================== Composer Status ====================

  const isComposerDisabled = !isMessagingEnabled || isDeleting;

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
        // Loading and error
        isLoading={isMessagesLoading}
        isFetching={isMessagesFetching}
        isError={isMessagesError}
        error={messagesError}
        onRetry={refetchMessages}
        // Permissions
        canSendMessages={canSendMessages}
        // Message actions
        onReply={handleReply}
        onEdit={handleEdit}
        onDelete={handleDelete}
        // Message action permissions
        canReply={isMessagingEnabled && !editingMessage}
        canEdit={isMessagingEnabled}
        canDelete={isMessagingEnabled}
        // Mutation state
        actionsDisabled={isMutating || isUploading || Boolean(deletingMessage)}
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
          onSend={handleSendMessage}
          onSendWithAttachments={handleSendWithAttachments}
          // Reply configuration
          replyToMessage={replyToMessage}
          onCancelReply={handleCancelReply}
          // Edit configuration
          editingMessage={editingMessage}
          onCancelEdit={handleCancelEdit}
          onUpdateMessage={handleUpdateMessage}
          isUpdating={isUpdating}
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

      {/* ==================== Delete Confirmation Dialog ==================== */}

      {deletingMessage && (
        <CommonDialog
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              handleCancelDelete();
            }
          }}
          title="Delete message?"
          description="This message will be deleted for everyone."
          closeDisabled={isDeleting}
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={handleCancelDelete}
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant="destructive"
                disabled={isMutating || !isMessagingEnabled}
                onClick={handleConfirmDelete}
              >
                {isDeleting && <Loader2 className="size-4 animate-spin" />}

                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </>
          }
        >
          {activeDeleteError && (
            <p role="alert" className="text-sm text-destructive">
              {activeDeleteError}
            </p>
          )}
        </CommonDialog>
      )}
    </div>
  );
};

export default ChatPage;
