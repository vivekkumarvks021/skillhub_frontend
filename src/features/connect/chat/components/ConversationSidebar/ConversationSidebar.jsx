import { SquarePen, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";

import ConversationList from "../ConversationList/ConversationList";

// ==================== Conversation Sidebar ====================

const ConversationSidebar = ({
  currentUserId,
  selectedConversationId,
  onSelectConversation,
  onNewConversation,
  onCreateGroup,
}) => {
  return (
    <aside
      aria-label="Conversations"
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-white"
    >
      {/* ==================== Sidebar Header ==================== */}

      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-4">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Messaging
        </h2>

        {/* Conversation Actions */}
        <div className="flex items-center gap-1">
          {/* Create Group */}
          {onCreateGroup && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
              onClick={onCreateGroup}
              title="Create group"
              aria-label="Create group"
            >
              <UsersRound className="h-5 w-5" />
            </Button>
          )}

          {/* New Conversation */}
          {onNewConversation && (
            <Button
              type="button"
              size="icon"
              className="h-9 w-9 bg-indigo-600 text-white hover:bg-indigo-700"
              onClick={onNewConversation}
              title="New conversation"
              aria-label="New conversation"
            >
              <SquarePen className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* ==================== Conversation List ==================== */}

      <ConversationList
        currentUserId={currentUserId}
        selectedConversationId={selectedConversationId}
        onSelect={onSelectConversation}
      />
    </aside>
  );
};

export default ConversationSidebar;
