import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UsersRound,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { useGetMyConnectionsQuery } from "@/features/connect/network/services/networkApi";

import { useCreateGroupConversationMutation } from "../../services/chatApi";

const CHAT_PATH = "/dashboard/connect/chat";
const PAGE_SIZE = 10;
const MIN_SELECTED_MEMBERS = 2;

const CreateGroupDialog = ({ open, onOpenChange }) => {
  const navigate = useNavigate();

  // ==================== Local State ====================

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState("");

  // ==================== API ====================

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

  const [createGroupConversation, { isLoading: isCreating }] =
    useCreateGroupConversationMutation();

  // ==================== Derived State ====================

  const connections = currentData?.data || [];
  const pagination = currentData?.pagination;

  const canCreate =
    name.trim().length > 0 &&
    selectedMembers.length >= MIN_SELECTED_MEMBERS &&
    !isCreating;

  // ==================== Helpers ====================

  const getInitials = (name) =>
    (name?.trim() || "User")
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  const resetForm = () => {
    setName("");
    setDescription("");
    setSelectedMembers([]);
    setPage(1);
    setActionError("");
  };

  // ==================== Dialog Handler ====================

  const handleOpenChange = (nextOpen) => {
    if (isCreating) return;

    if (!nextOpen) {
      resetForm();
    }

    onOpenChange(nextOpen);
  };

  // ==================== Member Selection ====================

  const handleToggleMember = (user) => {
    if (isCreating) return;

    setActionError("");

    setSelectedMembers((prev) => {
      const exists = prev.some((member) => member._id === user._id);

      if (exists) {
        return prev.filter((member) => member._id !== user._id);
      }

      return [...prev, user];
    });
  };

  const handleRemoveMember = (userId) => {
    setSelectedMembers((prev) =>
      prev.filter((member) => member._id !== userId),
    );

    setActionError("");
  };

  // ==================== Create Group ====================

  const handleCreateGroup = async (event) => {
    event.preventDefault();

    if (!canCreate) return;

    setActionError("");

    try {
      const response = await createGroupConversation({
        name: name.trim(),
        description: description.trim(),
        memberIds: selectedMembers.map((member) => member._id),
      }).unwrap();

      const conversationId = response?.data?._id;

      if (!conversationId) {
        throw new Error("Group conversation ID not received");
      }

      resetForm();

      onOpenChange(false);

      navigate(`${CHAT_PATH}/${conversationId}`);
    } catch (error) {
      setActionError(
        error?.data?.message || error?.message || "Unable to create group",
      );
    }
  };

  // ==================== UI ====================

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Create group"
      description="Start a group conversation with your connections."
      closeDisabled={isCreating}
    >
      <form className="space-y-5" onSubmit={handleCreateGroup}>
        {/* Group Information */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="group-name" className="text-sm font-medium">
              Group name
            </label>

            <Input
              id="group-name"
              value={name}
              placeholder="Enter group name"
              disabled={isCreating}
              required
              onChange={(event) => {
                setName(event.target.value);
                setActionError("");
              }}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="group-description" className="text-sm font-medium">
              Description (optional)
            </label>

            <textarea
              id="group-description"
              rows={3}
              value={description}
              placeholder="What is this group about?"
              disabled={isCreating}
              onChange={(event) => {
                setDescription(event.target.value);
                setActionError("");
              }}
              className="
                w-full resize-none rounded-md border
                bg-background px-3 py-2 text-sm
                outline-none focus-visible:ring-2
                focus-visible:ring-indigo-500
                disabled:opacity-50
              "
            />
          </div>
        </div>

        {/* Selected Members */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Selected members</h3>

            <span className="text-xs text-slate-500">
              {selectedMembers.length} selected
            </span>
          </div>

          <div className="flex max-h-28 flex-wrap items-center gap-2 overflow-y-auto rounded-lg border bg-slate-50 p-3">
            {selectedMembers.length === 0 ? (
              <p className="text-xs text-slate-500">
                Select at least two connections.
              </p>
            ) : (
              selectedMembers.map((member) => (
                <span
                  key={member._id}
                  className="flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-700"
                >
                  {member.name}

                  <button
                    type="button"
                    disabled={isCreating}
                    aria-label={`Remove ${member.name}`}
                    onClick={() => handleRemoveMember(member._id)}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Connections */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Your connections</h3>

          {/* Loading */}
          {(isLoading || (isFetching && !currentData)) && (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-indigo-600" />
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="space-y-2 rounded-lg border p-3">
              <p className="text-sm text-red-600">
                Unable to fetch connections.
              </p>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isFetching}
                onClick={() => refetch()}
              >
                Retry
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!isFetching && !isError && connections.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">
              No connections available.
            </p>
          )}

          {/* Connection List */}
          {!isError && connections.length > 0 && (
            <div className="max-h-[230px] space-y-1 overflow-y-auto">
              {connections.map((connection) => {
                const user = connection.user;

                if (!user) return null;

                const isSelected = selectedMembers.some(
                  (member) => member._id === user._id,
                );

                return (
                  <label
                    key={connection._id}
                    className={`
                      flex cursor-pointer items-center gap-3
                      rounded-lg border p-3 transition-colors
                      ${
                        isSelected
                          ? "border-indigo-200 bg-indigo-50"
                          : "border-transparent hover:bg-slate-50"
                      }
                    `}
                  >
                    <Avatar className="size-10 shrink-0">
                      <AvatarImage
                        src={user.profile?.profileImageUrl}
                        alt={user.name}
                      />

                      <AvatarFallback className="bg-indigo-100 text-indigo-700">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {user.name}
                      </p>

                      <p className="truncate text-xs capitalize text-slate-500">
                        {user.profile?.headline || user.role}
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      className="size-4 shrink-0 accent-indigo-600"
                      checked={isSelected}
                      disabled={isCreating || isFetching}
                      aria-label={`Select ${user.name}`}
                      onChange={() => handleToggleMember(user)}
                    />
                  </label>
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

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={
                    !pagination.hasPreviousPage || isFetching || isCreating
                  }
                  onClick={() => setPage((prev) => prev - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={!pagination.hasNextPage || isFetching || isCreating}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {actionError && (
          <p
            role="alert"
            className="rounded-md bg-red-50 p-3 text-sm text-red-600"
          >
            {actionError}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-xs text-slate-500">
            {selectedMembers.length + 1} members including you
          </p>

          <Button
            type="submit"
            disabled={!canCreate}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {isCreating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UsersRound className="size-4" />
            )}

            {isCreating ? "Creating..." : "Create group"}
          </Button>
        </div>
      </form>
    </CommonDialog>
  );
};

export default CreateGroupDialog;
