import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ShieldBan } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useGetBlockedUsersQuery } from "../services/networkApi";

import BlockedUserCard from "../components/BlockedUserCard/BlockedUserCard";
import NetworkPagination from "../components/NetworkPagination/NetworkPagination";

const PAGE_LIMIT = 12;

const BlockedUsersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = Number(searchParams.get("page"));

  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const { currentData, isLoading, isFetching, isError, error, refetch } =
    useGetBlockedUsersQuery({
      page,
      limit: PAGE_LIMIT,
    });

  const blockedUsers = currentData?.data || [];
  const pagination = currentData?.pagination;

  // Handle empty last page after unblocking
  useEffect(() => {
    if (!pagination || isFetching || isError) {
      return;
    }

    const lastPage = Math.max(1, pagination.totalPages);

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

  const handlePageChange = (newPage) => {
    setSearchParams((previousParams) => {
      const params = new URLSearchParams(previousParams);

      params.set("page", String(newPage));

      return params;
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Blocked Users</h2>

        {pagination && (
          <span className="text-sm text-muted-foreground">
            {pagination.total} blocked users
          </span>
        )}
      </div>

      {/* Error State */}
      {isError && (
        <div className="space-y-3 rounded-lg border p-4">
          <p role="alert" className="text-sm text-destructive">
            {error?.data?.message || "Failed to fetch blocked users"}
          </p>

          <Button variant="outline" disabled={isFetching} onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading State */}
      {(isLoading || (isFetching && !currentData)) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isFetching && !isError && blockedUsers.length === 0 && (
        <div className="space-y-3 rounded-xl border border-dashed py-12 text-center">
          <ShieldBan className="mx-auto h-10 w-10 text-muted-foreground" />

          <h3 className="font-medium">No blocked users</h3>

          <p className="text-sm text-muted-foreground">
            Users you block will appear here.
          </p>
        </div>
      )}

      {/* Blocked Users Listing */}
      {currentData && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {blockedUsers.map((blockedRecord) => (
            <BlockedUserCard
              key={blockedRecord._id}
              blockedRecord={blockedRecord}
              disabled={isFetching || isError}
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
    </div>
  );
};

export default BlockedUsersPage;
