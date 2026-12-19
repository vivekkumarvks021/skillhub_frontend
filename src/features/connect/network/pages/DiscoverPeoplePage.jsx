import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useDiscoverPeopleQuery } from "../services/networkApi";

import PersonCard from "../components/PersonCard/PersonCard";

import {
  NETWORK_ROLE_OPTIONS,
  NETWORK_PAGE_LIMIT,
} from "../constants/network.constants";
import NetworkPagination from "../components/NetworkPagination/NetworkPagination";
const DiscoverPeoplePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = Number(searchParams.get("page"));

  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const search = searchParams.get("search") || "";

  const rawRole = searchParams.get("role") || "";

  const role = NETWORK_ROLE_OPTIONS.some((option) => option.value === rawRole)
    ? rawRole
    : "";

  const [searchInput, setSearchInput] = useState(search);

  // Synchronize search input on browser navigation
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Debounced search
  useEffect(() => {
    if (searchInput.trim() === search) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setSearchParams(
        (previousParams) => {
          const params = new URLSearchParams(previousParams);

          if (searchInput.trim()) {
            params.set("search", searchInput.trim());
          } else {
            params.delete("search");
          }

          params.set("page", "1");

          return params;
        },
        { replace: true },
      );
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [searchInput, search, setSearchParams]);

  // Fetch people
  const { currentData, isLoading, isFetching, isError, error, refetch } =
    useDiscoverPeopleQuery({
      page,
      limit: NETWORK_PAGE_LIMIT,
      search,
      role,
    });

  const people = currentData?.data || [];
  const pagination = currentData?.pagination;

  const handleRoleChange = (value) => {
    setSearchParams((previousParams) => {
      const params = new URLSearchParams(previousParams);

      if (value) {
        params.set("role", value);
      } else {
        params.delete("role");
      }

      params.set("page", "1");

      return params;
    });
  };

  const handlePageChange = (newPage) => {
    setSearchParams((previousParams) => {
      const params = new URLSearchParams(previousParams);

      params.set("page", String(newPage));

      return params;
    });
  };

  return (
    <div className="space-y-5">
      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            className="pl-9"
            placeholder="Search by name, skills or location..."
            value={searchInput}
            maxLength={100}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>

        <select
          aria-label="Filter by role"
          className="rounded-md border bg-background px-3 py-2 text-sm"
          value={role}
          onChange={(event) => handleRoleChange(event.target.value)}
        >
          {NETWORK_ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Error state */}
      {isError && (
        <div className="space-y-2 rounded-lg border p-4">
          <p role="alert" className="text-destructive">
            {error?.data?.message || "Failed to fetch people"}
          </p>

          <Button variant="outline" onClick={refetch} disabled={isFetching}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading state */}
      {(isLoading || (isFetching && !currentData)) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: NETWORK_PAGE_LIMIT }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isFetching && !isError && people.length === 0 && (
        <div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
          No professionals found.
        </div>
      )}

      {/* People listing */}
      {currentData && (
        <>
          <p className="text-sm text-muted-foreground">
            {pagination?.total || 0} professionals found
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {people.map((person) => (
              <PersonCard
                key={person._id}
                person={person}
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

export default DiscoverPeoplePage;
