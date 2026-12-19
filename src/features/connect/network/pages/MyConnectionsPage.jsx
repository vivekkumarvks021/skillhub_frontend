import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { Users, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import CommonDialog from "@/components/common/CommonDialog";

import {
  useGetMyConnectionsQuery,
  useRemoveConnectionMutation,
} from "../services/networkApi";

import ConnectionCard from "../components/ConnectionCard/ConnectionCard";
import NetworkPagination from "../components/NetworkPagination/NetworkPagination";

const PAGE_LIMIT = 12;

const MyConnectionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedConnectionId, setSelectedConnectionId] = useState(null);

  // Pagination from URL
  const rawPage = Number(searchParams.get("page"));

  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  // Fetch connections
  const { currentData, isLoading, isFetching, isError, error, refetch } =
    useGetMyConnectionsQuery({
      page,
      limit: PAGE_LIMIT,
    });

  // Remove connection mutation
  const [
    removeConnection,
    { isLoading: isRemoving, error: removeError, reset: resetRemoveMutation },
  ] = useRemoveConnectionMutation();

  const connections = currentData?.data || [];
  const pagination = currentData?.pagination;

  // Get selected connection from RTK Query data
  const selectedConnection = connections.find(
    (connection) => connection._id === selectedConnectionId,
  );

  // Handle empty last page after removing a connection
  useEffect(() => {
    if (!pagination || isFetching || isError) {
      return;
    }

    const lastPage = Math.max(pagination.totalPages, 1);

    if (page > lastPage) {
      setSearchParams(
        (previousParams) => {
          const params = new URLSearchParams(previousParams);

          params.set("page", String(lastPage));

          return params;
        },
        { replace: true },
      );
    }
  }, [pagination, page, isFetching, isError, setSearchParams]);

  // Open remove confirmation dialog
  const handleOpenRemoveDialog = (connectionId) => {
    resetRemoveMutation();
    setSelectedConnectionId(connectionId);
  };

  // Close confirmation dialog
  const handleCloseRemoveDialog = () => {
    if (isRemoving) {
      return;
    }

    setSelectedConnectionId(null);
    resetRemoveMutation();
  };

  // Remove connection
  const handleRemoveConnection = async () => {
    if (!selectedConnection || isFetching) {
      return;
    }

    try {
      await removeConnection({
        connectionId: selectedConnection._id,
        expectedUpdatedAt: selectedConnection.updatedAt,
      }).unwrap();

      setSelectedConnectionId(null);
    } catch (error) {
      // Error available through mutation's removeError
      console.error(error);
    }
  };

  // Change page
  const handlePageChange = (newPage) => {
    setSearchParams((previousParams) => {
      const params = new URLSearchParams(previousParams);

      params.set("page", String(newPage));

      return params;
    });
  };

  return (
    <div className="space-y-5">
      {/* Connections count */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">My Connections</h2>

        {pagination && (
          <p className="text-sm text-muted-foreground">
            {pagination.total} connections
          </p>
        )}
      </div>

      {/* Error state */}
      {isError && (
        <div className="space-y-3 rounded-lg border p-4">
          <p role="alert" className="text-destructive">
            {error?.data?.message || "Failed to fetch connections"}
          </p>

          <Button variant="outline" onClick={refetch} disabled={isFetching}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading state */}
      {(isLoading || (isFetching && !currentData)) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isFetching && !isError && connections.length === 0 && (
        <div className="space-y-2 rounded-lg border border-dashed p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-muted-foreground" />

          <h3 className="font-medium">No connections found</h3>

          <p className="text-sm text-muted-foreground">
            Start connecting with other professionals.
          </p>
        </div>
      )}

      {/* Connections listing */}
      {currentData && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {connections.map((connection) => (
            <ConnectionCard
              key={connection._id}
              connection={connection}
              onRemove={handleOpenRemoveDialog}
              disabled={isFetching || isRemoving || isError}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      <NetworkPagination
        pagination={pagination}
        onPageChange={handlePageChange}
        isFetching={isFetching}
      />

      {/* Remove Connection Dialog */}
      <CommonDialog
        open={Boolean(selectedConnection)}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseRemoveDialog();
          }
        }}
        title="Remove Connection"
        description={`Are you sure you want to remove ${
          selectedConnection?.user?.name || "this user"
        } from your connections?`}
        size="sm"
        closeDisabled={isRemoving}
        footer={
          <>
            <Button
              variant="outline"
              disabled={isRemoving}
              onClick={handleCloseRemoveDialog}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={isRemoving || isFetching || !selectedConnection}
              onClick={handleRemoveConnection}
            >
              {isRemoving ? "Removing..." : "Remove"}
            </Button>
          </>
        }
      >
        {removeError && (
          <p role="alert" className="text-sm text-destructive">
            {removeError?.data?.message || "Failed to remove connection"}
          </p>
        )}
      </CommonDialog>
    </div>
  );
};

export default MyConnectionsPage;
