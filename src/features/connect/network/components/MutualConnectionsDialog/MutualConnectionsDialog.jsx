import { useState } from "react";
import { Users } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { useGetMutualConnectionsQuery } from "../../services/networkApi";

const MutualConnectionsDialog = ({ open, onOpenChange, userId, userName }) => {
  const [page, setPage] = useState(1);

  const { currentData, isFetching, isError, error, refetch } =
    useGetMutualConnectionsQuery(
      {
        userId,
        page,
        limit: 10,
      },
      {
        skip: !open || !userId,
      },
    );

  const connections = currentData?.data || [];
  const pagination = currentData?.pagination;

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Mutual Connections"
      description={`Your mutual connections with ${userName}`}
      size="md"
      footer={
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Loading */}
        {isFetching && !currentData && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Loading mutual connections...
          </p>
        )}

        {/* Error */}
        {isError && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-destructive">
              {error?.data?.message || "Failed to fetch mutual connections"}
            </p>

            <Button variant="outline" onClick={refetch} disabled={isFetching}>
              Retry
            </Button>
          </div>
        )}

        {/* Empty */}
        {!isFetching && !isError && connections.length === 0 && (
          <div className="space-y-2 py-8 text-center">
            <Users className="mx-auto h-9 w-9 text-muted-foreground" />

            <p className="text-sm text-muted-foreground">
              No mutual connections found
            </p>
          </div>
        )}

        {/* Listing */}
        <div className="max-h-80 divide-y overflow-y-auto">
          {connections.map((user) => (
            <div key={user._id} className="flex items-center gap-3 py-3">
              <Avatar className="h-11 w-11">
                <AvatarImage
                  src={user.profile?.profileImageUrl}
                  alt={user.name}
                />

                <AvatarFallback>
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user.name}</p>

                <p className="truncate text-xs text-muted-foreground">
                  {user.profile?.headline || user.role}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPreviousPage || isFetching}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </Button>

            <span className="text-xs text-muted-foreground">
              {page} / {pagination.totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNextPage || isFetching}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </CommonDialog>
  );
};

export default MutualConnectionsDialog;
