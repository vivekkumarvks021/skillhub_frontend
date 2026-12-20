import { useState } from "react";
import {
  MessageCircle,
  UsersRound,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { useGetMyConnectionsQuery } from "@/features/connect/network/services/networkApi";

import { useStartDirectConversation } from "../../hooks/useStartDirectConversation";

const PAGE_SIZE = 10;

const NewConversationDialog = ({ open, onOpenChange }) => {
  // ==================== Local State ====================

  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState("");
  const [startingUserId, setStartingUserId] = useState(null);

  // ==================== Fetch Connections ====================

  const { currentData, isLoading, isFetching, isError, refetch } =
    useGetMyConnectionsQuery(
      {
        page,
        limit: PAGE_SIZE,
      },
      {
        skip: !open,
        refetchOnMountOrArgChange: true,
      },
    );

  const connections = currentData?.data || [];
  const pagination = currentData?.pagination;

  // ==================== Start Conversation ====================

  const { startDirectConversation, isStarting } = useStartDirectConversation();

  const handleOpenChange = (nextOpen) => {
    if (isStarting || startingUserId) return;

    if (!nextOpen) {
      setPage(1);
      setActionError("");
    }

    onOpenChange(nextOpen);
  };

  const handleStartConversation = async (userId) => {
    if (startingUserId || isStarting) return;

    setActionError("");
    setStartingUserId(userId);

    try {
      await startDirectConversation(userId);

      setPage(1);
      onOpenChange(false);
    } catch (error) {
      setActionError(
        error?.data?.message ||
          error?.message ||
          "Unable to start conversation",
      );
    } finally {
      setStartingUserId(null);
    }
  };

  const isActionDisabled = isStarting || Boolean(startingUserId) || isFetching;

  // ==================== Helpers ====================

  const getInitials = (name) => {
    return (name?.trim() || "User")
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // ==================== UI ====================

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="New conversation"
      description="Select a connection to start messaging."
      closeDisabled={isStarting || Boolean(startingUserId)}
    >
      <div className="space-y-4">
        {/* Loading State */}
        {(isLoading || (isFetching && !currentData)) && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="size-5 animate-spin" />
            Loading connections...
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-600">Unable to fetch connections.</p>

            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isFetching && !isError && connections.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <UsersRound className="size-7 text-slate-400" />
            </div>

            <h3 className="font-semibold">No connections found</h3>

            <p className="text-sm text-slate-500">
              Connect with professionals to start messaging.
            </p>
          </div>
        )}

        {/* Connections List */}
        {!isError && connections.length > 0 && (
          <div className="max-h-[360px] space-y-1 overflow-y-auto">
            {connections.map((connection) => {
              const user = connection.user;

              if (!user) return null;

              const profile = user.profile;
              const isSelected = startingUserId === user._id;

              return (
                <button
                  key={connection._id}
                  type="button"
                  disabled={isActionDisabled}
                  onClick={() => handleStartConversation(user._id)}
                  className="
                    flex w-full items-center gap-3 rounded-lg
                    border border-transparent p-3 text-left
                    transition-colors
                    hover:border-indigo-100 hover:bg-indigo-50
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  <Avatar className="size-12 shrink-0">
                    <AvatarImage
                      src={profile?.profileImageUrl}
                      alt={user.name}
                    />

                    <AvatarFallback className="bg-indigo-100 font-semibold text-indigo-700">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.name}
                    </p>

                    <p className="truncate text-xs capitalize text-slate-500">
                      {profile?.headline || user.role}
                    </p>
                  </div>

                  {isSelected ? (
                    <Loader2 className="size-5 shrink-0 animate-spin text-indigo-600" />
                  ) : (
                    <MessageCircle className="size-5 shrink-0 text-indigo-600" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isError && pagination?.totalPages > 1 && (
          <div className="flex items-center justify-between border-t pt-3">
            <span className="text-xs text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={!pagination.hasPreviousPage || isActionDisabled}
                onClick={() => setPage((prev) => prev - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>

              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={!pagination.hasNextPage || isActionDisabled}
                onClick={() => setPage((prev) => prev + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Action Error */}
        {actionError && (
          <p
            role="alert"
            className="rounded-md bg-red-50 p-3 text-sm text-red-600"
          >
            {actionError}
          </p>
        )}
      </div>
    </CommonDialog>
  );
};

export default NewConversationDialog;
