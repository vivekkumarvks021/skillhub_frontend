import { useSelector } from "react-redux";
import { BellOff, UsersRound } from "lucide-react";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { CONVERSATION_TYPE } from "../../constants/chat.constants";

import { selectIsUserOnline } from "../../store/chatSlice";

// ==================== Get Initials ====================

const getInitials = (name) => {
  return (name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

// ==================== Format Timestamp ====================

const formatTimestamp = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const today = new Date();

  const yesterday = new Date();

  yesterday.setDate(today.getDate() - 1);

  // Today's messages
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  // Yesterday's messages
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  // Older messages
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",

    ...(date.getFullYear() !== today.getFullYear() && {
      year: "numeric",
    }),
  });
};

// ==================== Last Message Preview ====================

const getLastMessagePreview = (conversation, currentUserId) => {
  const lastMessage = conversation.lastMessage;

  if (!lastMessage) {
    return "Start a conversation";
  }

  if (lastMessage.isDeleted) {
    return "This message was deleted";
  }

  const hasAttachments =
    lastMessage.attachmentCount > 0 ||
    lastMessage.attachments?.length > 0 ||
    lastMessage.attachmentIds?.length > 0;

  const content =
    lastMessage.content?.trim() || (hasAttachments ? "Attachment" : "Message");

  const senderId = lastMessage.sender?._id;

  const isOwnMessage =
    senderId && currentUserId && String(senderId) === String(currentUserId);

  if (isOwnMessage) {
    return `You: ${content}`;
  }

  // Display sender name in group conversations
  if (
    conversation.type === CONVERSATION_TYPE.GROUP &&
    lastMessage.sender?.name
  ) {
    return `${lastMessage.sender.name}: ${content}`;
  }

  return content;
};

// ==================== Conversation Item ====================

const ConversationItem = ({
  conversation,
  currentUserId,
  isSelected = false,
  onSelect,
}) => {
  // ==================== Derived State ====================

  const isGroup = conversation.type === CONVERSATION_TYPE.GROUP;

  const participantId = conversation.participant?._id;

  const name =
    conversation.name || (isGroup ? "Group conversation" : "Unavailable user");

  const imageUrl =
    conversation.imageUrl ||
    (!isGroup ? conversation.participant?.profile?.profileImageUrl : "");

  const isOnline = useSelector((state) =>
    selectIsUserOnline(state, isGroup ? null : participantId),
  );

  const unreadCount = conversation.unreadCount || 0;

  const hasUnreadMessages = unreadCount > 0;

  const timestamp = formatTimestamp(
    conversation.lastMessageAt ||
      conversation.activityAt ||
      conversation.createdAt,
  );

  const lastMessagePreview = getLastMessagePreview(conversation, currentUserId);

  // ==================== UI ====================

  return (
    <button
      type="button"
      aria-current={isSelected ? "page" : undefined}
      onClick={() => onSelect(conversation._id)}
      className={`
        flex w-full items-center gap-3 border-l-2
        px-3 py-3.5 text-left transition-colors
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-inset
        focus-visible:ring-indigo-500
        ${
          isSelected
            ? "border-indigo-600 bg-indigo-50"
            : "border-transparent hover:bg-slate-50"
        }
      `}
    >
      {/* Profile / Group Avatar */}
      <div className="relative shrink-0">
        <Avatar className="h-12 w-12">
          <AvatarImage src={imageUrl || undefined} alt={name} />

          <AvatarFallback className="bg-indigo-100 font-medium text-indigo-700">
            {isGroup ? <UsersRound className="h-5 w-5" /> : getInitials(name)}
          </AvatarFallback>
        </Avatar>

        {/* Online Indicator */}
        {!isGroup && isOnline === true && (
          <span
            aria-label="Online"
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
          />
        )}
      </div>

      {/* Conversation Information */}
      <div className="min-w-0 flex-1 space-y-1">
        {/* Conversation Name */}
        <div className="flex items-center gap-1.5">
          <h3
            className={`
              truncate text-sm text-slate-900
              ${hasUnreadMessages ? "font-semibold" : "font-medium"}
            `}
          >
            {name}
          </h3>

          {conversation.isMuted && (
            <BellOff
              aria-label="Muted conversation"
              className="h-3.5 w-3.5 shrink-0 text-slate-400"
            />
          )}
        </div>

        {/* Last Message Preview */}
        <p
          className={`
            truncate text-xs
            ${
              hasUnreadMessages
                ? "font-medium text-slate-800"
                : "text-slate-500"
            }
          `}
        >
          {lastMessagePreview}
        </p>
      </div>

      {/* Timestamp and Unread Count */}
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span
          className={`
            whitespace-nowrap text-[11px] tabular-nums
            ${
              hasUnreadMessages
                ? "font-semibold text-indigo-600"
                : "text-slate-400"
            }
          `}
        >
          {timestamp}
        </span>

        {hasUnreadMessages && (
          <span
            aria-label={`${unreadCount} unread messages`}
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-medium text-white"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </div>
    </button>
  );
};

export default ConversationItem;
