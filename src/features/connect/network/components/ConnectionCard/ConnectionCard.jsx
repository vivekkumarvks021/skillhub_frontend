import { useState } from "react";

import {
  MapPin,
  UserRoundMinus,
  Users,
  MessageCircle,
  Loader2,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import BlockUserAction from "../BlockUserAction/BlockUserAction";

import MutualConnectionsDialog from "../MutualConnectionsDialog/MutualConnectionsDialog";

import { useStartDirectConversation } from "@/features/connect/chat/hooks/useStartDirectConversation";

const ConnectionCard = ({ connection, onRemove, disabled }) => {
  // ==================== Local State ====================

  const [isMutualDialogOpen, setIsMutualDialogOpen] = useState(false);

  const [messageError, setMessageError] = useState("");

  // ==================== Chat Hook ====================

  const { startDirectConversation, isStarting } = useStartDirectConversation();

  // ==================== Derived State ====================

  const user = connection.user;

  if (!user) {
    return null;
  }

  const profile = user.profile;

  const actionsDisabled = disabled || isStarting;

  const initials = (user.name?.trim() || "User")
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  // ==================== Message Action ====================

  const handleMessage = async () => {
    setMessageError("");

    try {
      await startDirectConversation(user._id);
    } catch (error) {
      setMessageError(
        error?.data?.message ||
          error?.message ||
          "Unable to start conversation",
      );
    }
  };

  // ==================== UI ====================

  return (
    <Card className="flex h-full flex-col gap-4 rounded-xl p-4 shadow-sm transition-shadow hover:shadow-md">
      {/* User Information */}
      <div className="flex items-start gap-3">
        <Avatar className="h-14 w-14 shrink-0">
          <AvatarImage src={profile?.profileImageUrl} alt={user.name} />

          <AvatarFallback className="bg-indigo-50 font-semibold text-indigo-700">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate font-semibold">{user.name}</h3>

          <p className="line-clamp-2 text-sm text-muted-foreground">
            {profile?.headline || user.role}
          </p>

          {profile?.location && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />

              {profile.location}
            </div>
          )}
        </div>
      </div>

      {/* Current Company */}
      {profile?.currentExperience && (
        <p className="text-xs text-muted-foreground">
          {profile.currentExperience.designation} at{" "}
          {profile.currentExperience.companyName}
        </p>
      )}

      {/* Mutual Connections */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-auto w-fit px-0 text-xs text-indigo-600 hover:text-indigo-700"
        onClick={() => setIsMutualDialogOpen(true)}
      >
        <Users className="h-4 w-4" />
        Mutual connections
      </Button>

      {/* Connection Actions */}
      <div className="space-y-2 border-t pt-3">
        {/* Primary Action: Message */}
        <Button
          type="button"
          size="sm"
          className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
          disabled={actionsDisabled || !user._id}
          onClick={handleMessage}
        >
          {isStarting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MessageCircle className="h-4 w-4" />
          )}

          {isStarting ? "Opening chat..." : "Message"}
        </Button>

        {/* Secondary Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            disabled={actionsDisabled}
            onClick={() => onRemove(connection._id)}
          >
            <UserRoundMinus className="h-4 w-4" />
            Remove Connection
          </Button>

          <BlockUserAction
            userId={user._id}
            userName={user.name}
            disabled={actionsDisabled}
          />
        </div>

        {/* Message Error */}
        {messageError && (
          <p role="alert" className="text-xs text-destructive">
            {messageError}
          </p>
        )}
      </div>

      {/* Mutual Connections Dialog */}
      {isMutualDialogOpen && (
        <MutualConnectionsDialog
          open={isMutualDialogOpen}
          onOpenChange={setIsMutualDialogOpen}
          userId={user._id}
          userName={user.name}
        />
      )}
    </Card>
  );
};

export default ConnectionCard;
