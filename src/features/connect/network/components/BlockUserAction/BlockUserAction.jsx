import { useState } from "react";
import { ShieldBan, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import CommonDialog from "@/components/common/CommonDialog";

import {
  useBlockUserMutation,
  useUnblockUserMutation,
} from "../../services/networkApi";

const BlockUserAction = ({
  userId,
  userName,
  action = "block",
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);

  const [blockUser, blockState] = useBlockUserMutation();

  const [unblockUser, unblockState] = useUnblockUserMutation();

  const isUnblock = action === "unblock";

  const mutationState = isUnblock ? unblockState : blockState;

  const { isLoading, error, reset } = mutationState;

  const handleOpenChange = (nextOpen) => {
    if (isLoading) return;

    reset();
    setOpen(nextOpen);
  };

  const handleConfirm = async () => {
    if (isLoading || disabled) return;

    try {
      if (isUnblock) {
        await unblockUser({ userId }).unwrap();
      } else {
        await blockUser({ userId }).unwrap();
      }

      setOpen(false);
    } catch {
      // Error handled by RTK Query mutation state
    }
  };

  return (
    <>
      {/* Action Button */}
      <Button
        variant={isUnblock ? "outline" : "ghost"}
        size="sm"
        disabled={disabled || isLoading}
        className={
          isUnblock ? "w-full" : "text-destructive hover:text-destructive"
        }
        onClick={() => handleOpenChange(true)}
      >
        {!isUnblock && <ShieldBan className="h-4 w-4" />}

        {isUnblock ? "Unblock" : "Block"}
      </Button>

      {/* Confirmation Dialog */}
      <CommonDialog
        open={open}
        onOpenChange={handleOpenChange}
        title={isUnblock ? "Unblock User" : "Block User"}
        description={
          isUnblock
            ? `Are you sure you want to unblock ${userName}?`
            : `Are you sure you want to block ${userName}?`
        }
        size="sm"
        closeDisabled={isLoading}
        footer={
          <>
            <Button
              variant="outline"
              disabled={isLoading}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              variant={isUnblock ? "default" : "destructive"}
              disabled={isLoading || disabled}
              onClick={handleConfirm}
            >
              {isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}

              {isLoading
                ? isUnblock
                  ? "Unblocking..."
                  : "Blocking..."
                : isUnblock
                  ? "Unblock"
                  : "Block"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {isUnblock
              ? "You will be able to connect with this user again. Previous connections will not be restored."
              : "Existing connections and pending invitations with this user will be removed."}
          </p>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error?.data?.message || "Something went wrong"}
            </p>
          )}
        </div>
      </CommonDialog>
    </>
  );
};

export default BlockUserAction;
