import { useRef } from "react";

import { Ellipsis, Reply, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

// ==================== Message Actions ====================

const MessageActions = ({
  message,

  canReply = false,
  canEdit = false,
  canDelete = false,

  onReply,
  onEdit,
  onDelete,

  disabled = false,
}) => {
  const skipRestoreFocusRef = useRef(false);

  // ==================== Derived State ====================

  const isOwnMessage = message?.isMine === true;

  const isDeleted = message?.isDeleted === true;

  if (!message?._id || isDeleted) {
    return null;
  }

  // ==================== Action Permissions ====================

  const showReply = canReply && typeof onReply === "function";

  const showEdit = isOwnMessage && canEdit && typeof onEdit === "function";

  const showDelete =
    isOwnMessage && canDelete && typeof onDelete === "function";

  const hasActions = showReply || showEdit || showDelete;

  if (!hasActions) {
    return null;
  }

  // ==================== Handle Action ====================

  const handleAction = (callback) => {
    if (disabled || typeof callback !== "function") {
      return;
    }

    // Allow composer or delete dialog to receive focus
    skipRestoreFocusRef.current = true;

    callback(message);
  };

  // ==================== Handle Menu State ====================

  const handleOpenChange = (open) => {
    if (open) {
      skipRestoreFocusRef.current = false;
    }
  };

  // ==================== Handle Final Focus ====================

  const handleFinalFocus = () => {
    const shouldRestoreFocus = !skipRestoreFocusRef.current;

    skipRestoreFocusRef.current = false;

    return shouldRestoreFocus;
  };

  // ==================== UI ====================

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      {/* More Actions Button */}
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            title="Message actions"
            aria-label="Message actions"
            className="
              message-actions-trigger
              size-8 shrink-0 rounded-full
              text-slate-500
              hover:bg-slate-200
              hover:text-slate-900
            "
          />
        }
      >
        <Ellipsis className="size-4" aria-hidden="true" />
      </DropdownMenuTrigger>

      {/* ==================== Actions Dropdown ==================== */}

      <DropdownMenuContent
        align={isOwnMessage ? "end" : "start"}
        sideOffset={6}
        className="min-w-[170px]"
        finalFocus={handleFinalFocus}
      >
        {/* Reply */}
        {showReply && (
          <DropdownMenuItem
            disabled={disabled}
            onClick={() => handleAction(onReply)}
            className="cursor-pointer gap-2"
          >
            <Reply className="size-4" aria-hidden="true" />
            Reply
          </DropdownMenuItem>
        )}

        {/* Edit */}
        {showEdit && (
          <DropdownMenuItem
            disabled={disabled}
            onClick={() => handleAction(onEdit)}
            className="cursor-pointer gap-2"
          >
            <Pencil className="size-4" aria-hidden="true" />
            Edit message
          </DropdownMenuItem>
        )}

        {/* Separator Before Delete */}
        {showDelete && (showReply || showEdit) && <DropdownMenuSeparator />}

        {/* Delete */}
        {showDelete && (
          <DropdownMenuItem
            disabled={disabled}
            onClick={() => handleAction(onDelete)}
            className="
              cursor-pointer gap-2 text-red-600
              data-[highlighted]:bg-red-50
              data-[highlighted]:text-red-700
            "
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Delete message
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default MessageActions;
