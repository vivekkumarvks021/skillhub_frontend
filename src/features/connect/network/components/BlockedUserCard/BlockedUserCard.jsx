import { Card } from "@/components/ui/card";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import BlockUserAction from "../BlockUserAction/BlockUserAction";

const BlockedUserCard = ({ blockedRecord, disabled }) => {
  const user = blockedRecord.blockedUser;

  if (!user) return null;

  const initials = (user.name?.trim() || "User")
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="flex flex-col gap-4 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 shrink-0">
          <AvatarFallback className="bg-muted font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{user.name}</h3>

          <p className="text-sm capitalize text-muted-foreground">
            {user.role}
          </p>
        </div>
      </div>

      <BlockUserAction
        userId={user._id}
        userName={user.name}
        action="unblock"
        disabled={disabled}
      />
    </Card>
  );
};

export default BlockedUserCard;
