import { useState } from "react";
import { useNavigate, useMatch, useOutlet } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";

import ConversationSidebar from "../components/ConversationSidebar/ConversationSidebar";
import ChatEmptyState from "../components/ChatEmptyState/ChatEmptyState";
import NewConversationDialog from "../components/NewConversationDialog/NewConversationDialog";
import CreateGroupDialog from "../components/CreateGroupDialog/CreateGroupDialog";

const CHAT_PATH = "/dashboard/connect/chat";

const ChatLayout = () => {
  const navigate = useNavigate();
  const outlet = useOutlet();

  const { data: user } = useCurrentUser();

  // ==================== Local State ====================

  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false);

  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  // ==================== Derived State ====================

  const match = useMatch(`${CHAT_PATH}/:conversationId`);

  const selectedConversationId = match?.params?.conversationId || null;

  const hasSelectedConversation = Boolean(selectedConversationId);

  const currentUserId = user?.id || user?._id;

  // ==================== Navigation ====================

  const handleSelectConversation = (conversationId) => {
    if (conversationId === selectedConversationId) return;

    navigate(`${CHAT_PATH}/${conversationId}`);
  };

  const handleBackToConversations = () => {
    navigate(CHAT_PATH);
  };

  // ==================== Dialog Handlers ====================

  const handleNewConversation = () => {
    setIsNewConversationOpen(true);
  };

  const handleCreateGroup = () => {
    setIsCreateGroupOpen(true);
  };

  // ==================== UI ====================

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Conversation Sidebar */}
      <div
        className={`
          h-full min-h-0 w-full
          lg:w-[320px] lg:shrink-0
          lg:border-r lg:border-slate-200
          xl:w-[350px]
          ${hasSelectedConversation ? "hidden lg:block" : "block"}
        `}
      >
        <ConversationSidebar
          currentUserId={currentUserId}
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
          onCreateGroup={handleCreateGroup}
        />
      </div>

      {/* Conversation Content */}
      <section
        aria-label="Conversation content"
        className={`
          min-h-0 min-w-0 flex-1 flex-col overflow-hidden
          ${hasSelectedConversation ? "flex" : "hidden lg:flex"}
        `}
      >
        {/* Mobile Back Button */}
        {hasSelectedConversation && (
          <div className="flex shrink-0 items-center border-b border-slate-100 px-3 py-2 lg:hidden">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleBackToConversations}
              className="gap-2 text-slate-600"
            >
              <ArrowLeft className="size-4" />
              Back to conversations
            </Button>
          </div>
        )}

        {/* Active Conversation */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {outlet || <ChatEmptyState />}
        </div>
      </section>

      {/* New Direct Conversation Dialog */}
      {isNewConversationOpen && (
        <NewConversationDialog
          open={isNewConversationOpen}
          onOpenChange={setIsNewConversationOpen}
        />
      )}

      {/* Create Group Dialog */}
      {isCreateGroupOpen && (
        <CreateGroupDialog
          open={isCreateGroupOpen}
          onOpenChange={setIsCreateGroupOpen}
        />
      )}
    </div>
  );
};

export default ChatLayout;
