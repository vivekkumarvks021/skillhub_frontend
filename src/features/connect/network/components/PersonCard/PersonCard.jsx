import { useState } from "react";

import {
  MapPin,
  UserRoundPlus,
  Users,
  Check,
  LoaderCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import {
  useSendConnectionRequestMutation,
  useWithdrawConnectionRequestMutation,
  useAcceptConnectionRequestMutation,
  useRejectConnectionRequestMutation,
} from "../../services/networkApi";

import { CONNECTION_RELATIONSHIP_STATUS } from "../../constants/network.constants";
import BlockUserAction from "../BlockUserAction/BlockUserAction";
import MutualConnectionsDialog from "../MutualConnectionsDialog/MutualConnectionsDialog";

const PersonCard = ({ person, isRefreshing = false }) => {
  // ==================== Local State ====================

  const [actionError, setActionError] = useState("");

  const [isMutualDialogOpen, setIsMutualDialogOpen] = useState(false);

  // ==================== Mutations ====================

  const [sendRequest, { isLoading: isSending }] =
    useSendConnectionRequestMutation();

  const [withdrawRequest, { isLoading: isWithdrawing }] =
    useWithdrawConnectionRequestMutation();

  const [acceptRequest, { isLoading: isAccepting }] =
    useAcceptConnectionRequestMutation();

  const [rejectRequest, { isLoading: isRejecting }] =
    useRejectConnectionRequestMutation();

  // ==================== Derived State ====================

  const profile = person.profile;
  const connection = person.connection;
  const status = connection?.status;

  const isLoading =
    isSending || isWithdrawing || isAccepting || isRejecting || isRefreshing;

  const initials = (person.name?.trim() || "User")
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  const roleLabel = person.role === "employer" ? "Employer" : "Developer";

  const skills = [...new Set(profile?.skills || [])];

  // ==================== Connection Actions ====================

  const handleAction = async (action) => {
    if (isLoading) return;

    setActionError("");

    try {
      if (action === "connect") {
        await sendRequest({
          recipientId: person._id,
        }).unwrap();

        return;
      }

      const payload = {
        connectionId: connection._id,
        expectedUpdatedAt: connection.updatedAt,
      };

      if (action === "withdraw") {
        await withdrawRequest(payload).unwrap();
      }

      if (action === "accept") {
        await acceptRequest(payload).unwrap();
      }

      if (action === "reject") {
        await rejectRequest(payload).unwrap();
      }
    } catch (error) {
      setActionError(error?.data?.message || "Something went wrong");
    }
  };

  // ==================== Render Actions ====================

  const renderConnectionActions = () => {
    switch (status) {
      case CONNECTION_RELATIONSHIP_STATUS.NOT_CONNECTED:
        return (
          <Button
            className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
            disabled={isLoading}
            onClick={() => handleAction("connect")}
          >
            {isSending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <UserRoundPlus className="h-4 w-4" />
            )}

            {isSending ? "Connecting..." : "Connect"}
          </Button>
        );

      case CONNECTION_RELATIONSHIP_STATUS.REQUEST_SENT:
        return (
          <Button
            className="w-full"
            variant="outline"
            disabled={isLoading}
            onClick={() => handleAction("withdraw")}
          >
            {isWithdrawing && <LoaderCircle className="h-4 w-4 animate-spin" />}

            {isWithdrawing ? "Withdrawing..." : "Withdraw Request"}
          </Button>
        );

      case CONNECTION_RELATIONSHIP_STATUS.REQUEST_RECEIVED:
        return (
          <div className="flex gap-2">
            <Button
              className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700"
              disabled={isLoading}
              onClick={() => handleAction("accept")}
            >
              {isAccepting && <LoaderCircle className="h-4 w-4 animate-spin" />}

              {isAccepting ? "Accepting..." : "Accept"}
            </Button>

            <Button
              className="flex-1"
              variant="outline"
              disabled={isLoading}
              onClick={() => handleAction("reject")}
            >
              {isRejecting ? "Rejecting..." : "Reject"}
            </Button>
          </div>
        );

      case CONNECTION_RELATIONSHIP_STATUS.CONNECTED:
        return (
          <div className="flex items-center justify-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <Check className="h-4 w-4" />
            Connected
          </div>
        );

      default:
        return null;
    }
  };

  // ==================== UI ====================

  return (
    <Card className="group flex h-full min-w-0 flex-col gap-0 overflow-hidden rounded-xl border bg-card p-0 shadow-sm transition-shadow duration-200 hover:shadow-md">
      {/* Card Body */}
      <div className="flex flex-1 flex-col gap-4 p-4">
        {/* Profile Header */}
        <div className="flex items-start gap-3">
          <Avatar className="h-14 w-14 shrink-0 border border-indigo-100">
            <AvatarImage
              src={profile?.profileImageUrl}
              alt={person.name}
              className="object-cover"
            />

            <AvatarFallback className="bg-indigo-50 text-base font-semibold text-indigo-700">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-1">
            {/* Name */}
            <h3
              title={person.name}
              className="truncate text-base font-semibold leading-tight"
            >
              {person.name}
            </h3>

            {/* Headline */}
            {profile?.headline && (
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {profile.headline}
              </p>
            )}

            {/* Role & Location */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {roleLabel}
              </span>

              {profile?.location && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {profile.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
              >
                {skill}
              </span>
            ))}

            {skills.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{skills.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="px-0 text-xs text-indigo-600 hover:text-indigo-700"
            onClick={() => setIsMutualDialogOpen(true)}
          >
            <Users className="h-4 w-4" />
            Mutual connections
          </Button>

          <BlockUserAction
            userId={person._id}
            userName={person.name}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Card Footer */}
      <div className="space-y-2 border-t bg-muted/20 px-4 py-3">
        {renderConnectionActions()}

        {actionError && (
          <p
            role="alert"
            className="rounded-md bg-red-50 p-2 text-xs text-destructive dark:bg-red-950"
          >
            {actionError}
          </p>
        )}
      </div>

      {/* Mutual Connections Dialog */}
      {isMutualDialogOpen && (
        <MutualConnectionsDialog
          open={isMutualDialogOpen}
          onOpenChange={setIsMutualDialogOpen}
          userId={person._id}
          userName={person.name}
        />
      )}
    </Card>
  );
};

export default PersonCard;
