import {
  UsersRound,
  Search,
  MoreVertical,
  BellOff,
  Archive,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { CONVERSATION_TYPE } from "../../constants/chat.constants";

const ChatHeader = ({
  conversation,
  isOnline = null,
  onSearch,
  onViewDetails,
  onOpenSettings,
}) => {
  if (!conversation) return null;

  // ==================== Derived State ====================

  const isDirect = conversation.type === CONVERSATION_TYPE.DIRECT;

  const isGroup = conversation.type === CONVERSATION_TYPE.GROUP;

  const participant = conversation.participant;

  const profile = participant?.profile;

  const canSendMessages = conversation.permissions?.canSendMessages === true;

  const showPresence =
    isDirect && canSendMessages && typeof isOnline === "boolean";

  const name = conversation.name || "Conversation";

  const imageUrl = conversation.imageUrl || profile?.profileImageUrl;

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // ==================== Render Subtitle ====================

  const renderSubtitle = () => {
    if (isGroup) {
      return (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <UsersRound className="size-3.5" />

          <span>{conversation.membersCount || 0} members</span>
        </div>
      );
    }

    if (showPresence) {
      return (
        <div className="flex items-center gap-1.5">
          <span
            className={`
              size-2 rounded-full
              ${isOnline ? "bg-emerald-500" : "bg-slate-400"}
            `}
          />

          <span
            className={`
              text-xs
              ${isOnline ? "text-emerald-600" : "text-slate-500"}
            `}
          >
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
      );
    }

    return (
      <p className="truncate text-xs capitalize text-slate-500">
        {profile?.headline || participant?.role || "Direct conversation"}
      </p>
    );
  };

  // ==================== UI ====================

  return (
    <header className="flex min-h-[72px] shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
      {/* Conversation Information */}
      <div className="flex min-w-0 items-center gap-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          <Avatar className="size-11">
            <AvatarImage src={imageUrl} alt={name} />

            <AvatarFallback className="bg-indigo-100 font-semibold text-indigo-700">
              {isGroup ? <UsersRound className="size-5" /> : initials}
            </AvatarFallback>
          </Avatar>

          {/* Online Indicator */}
          {showPresence && isOnline && (
            <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-white bg-emerald-500" />
          )}
        </div>

        {/* Conversation Name */}
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {name}
            </h2>

            {/* Muted Indicator */}
            {conversation.isMuted && (
              <span title="Conversation muted" className="shrink-0">
                <BellOff className="size-3.5 text-slate-400" />
              </span>
            )}

            {/* Archived Indicator */}
            {conversation.isArchived && (
              <span title="Conversation archived" className="shrink-0">
                <Archive className="size-3.5 text-slate-400" />
              </span>
            )}
          </div>

          {renderSubtitle()}
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex shrink-0 items-center gap-1">
        {/* Search Messages */}
        {onSearch && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Search messages"
            aria-label="Search messages"
            onClick={onSearch}
            className="text-slate-500 hover:text-indigo-600"
          >
            <Search className="size-5" />
          </Button>
        )}

        {/* Conversation Information */}
        {onViewDetails && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title={isGroup ? "Group information" : "Conversation information"}
            aria-label={
              isGroup ? "Group information" : "Conversation information"
            }
            onClick={onViewDetails}
            className="text-slate-500 hover:text-indigo-600"
          >
            <Info className="size-5" />
          </Button>
        )}

        {/* Conversation Settings */}
        {onOpenSettings && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Conversation settings"
            aria-label="Conversation settings"
            onClick={onOpenSettings}
            className="text-slate-500 hover:text-indigo-600"
          >
            <MoreVertical className="size-5" />
          </Button>
        )}
      </div>
    </header>
  );
};

export default ChatHeader;
