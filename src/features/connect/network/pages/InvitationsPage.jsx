import { useSearchParams } from "react-router-dom";

import { Inbox, Send, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  useGetReceivedConnectionRequestsQuery,
  useGetSentConnectionRequestsQuery,
} from "../services/networkApi";

import InvitationCard from "../components/InvitationCard/InvitationCard";
import NetworkPagination from "../components/NetworkPagination/NetworkPagination";

const PAGE_LIMIT = 10;

const InvitationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab from URL
  const activeTab = searchParams.get("tab") === "sent" ? "sent" : "received";

  // Pagination from URL
  const rawPage = Number(searchParams.get("page"));

  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const isReceived = activeTab === "received";

  // Received invitations
  const receivedQuery = useGetReceivedConnectionRequestsQuery(
    {
      page,
      limit: PAGE_LIMIT,
    },
    {
      skip: !isReceived,
    },
  );

  // Sent invitations
  const sentQuery = useGetSentConnectionRequestsQuery(
    {
      page,
      limit: PAGE_LIMIT,
    },
    {
      skip: isReceived,
    },
  );

  // Select active query
  const { currentData, isLoading, isFetching, isError, error, refetch } =
    isReceived ? receivedQuery : sentQuery;

  const invitations = currentData?.data || [];
  const pagination = currentData?.pagination;

  // Tab change
  const handleTabChange = (tab) => {
    setSearchParams((previousParams) => {
      const params = new URLSearchParams(previousParams);

      params.set("tab", tab);
      params.set("page", "1");

      return params;
    });
  };

  // Pagination
  const handlePageChange = (newPage) => {
    setSearchParams((previousParams) => {
      const params = new URLSearchParams(previousParams);

      params.set("page", String(newPage));

      return params;
    });
  };

  return (
    <div className="space-y-5">
      {/* Invitation tabs */}
      <div className="flex gap-2">
        <Button
          variant={isReceived ? "default" : "outline"}
          aria-pressed={isReceived}
          onClick={() => handleTabChange("received")}
        >
          <Inbox className="h-4 w-4" />
          Received
        </Button>

        <Button
          variant={!isReceived ? "default" : "outline"}
          aria-pressed={!isReceived}
          onClick={() => handleTabChange("sent")}
        >
          <Send className="h-4 w-4" />
          Sent
        </Button>
      </div>

      {/* Error state */}
      {isError && (
        <div className="space-y-3 rounded-lg border p-4">
          <p role="alert" className="text-destructive">
            {error?.data?.message || "Failed to fetch invitations"}
          </p>

          <Button variant="outline" onClick={refetch} disabled={isFetching}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading state */}
      {(isLoading || (isFetching && !currentData)) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isFetching && !isError && invitations.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <Inbox className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

          <p className="font-medium">No {activeTab} invitations</p>
        </div>
      )}

      {/* Invitations listing */}
      {currentData && (
        <>
          <p className="text-sm text-muted-foreground">
            {pagination?.total || 0} {activeTab} invitations
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {invitations.map((invitation) => (
              <InvitationCard
                key={invitation._id}
                invitation={invitation}
                type={activeTab}
                isRefreshing={isFetching || isError}
              />
            ))}
          </div>
        </>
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

export default InvitationsPage;
