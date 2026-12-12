import { useSearchParams } from "react-router-dom";
import {
  Search,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

import { useGetAdminEmployersQuery } from "@/features/admin/adminEmployerApi";

import EmployerVerificationBadge from "@/components/employer/EmployerVerificationBadge";

import { useState } from "react";

import EmployerDetailsDialog from "@/components/employer/EmployerDetailsDialog";

import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export default function AdminEmployersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedEmployerId, setSelectedEmployerId] = useState(null);
  const rawPage = Number(searchParams.get("page") || 1);
  const [successMessage, setSuccessMessage] = useState("");
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const search = searchParams.get("search") || "";

  const rawStatus = searchParams.get("status") || "";

  const status = STATUS_OPTIONS.some((option) => option.value === rawStatus)
    ? rawStatus
    : "";

  const {
    currentData: data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminEmployersQuery({
    page,
    limit: PAGE_SIZE,
    search,
    status,
  });

  const employers = data?.employers ?? [];

  const selectedEmployer = employers.find(
    (employer) => employer.id === selectedEmployerId,
  );
  const pagination = data?.pagination;

  const total = pagination?.total ?? 0;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  const updateSearchParams = (updates) => {
    setSearchParams(
      (previousParams) => {
        const nextParams = new URLSearchParams(previousParams);

        Object.entries(updates).forEach(([key, value]) => {
          if (value === "" || value === null || value === undefined) {
            nextParams.delete(key);
          } else {
            nextParams.set(key, String(value));
          }
        });

        return nextParams;
      },
      { replace: true },
    );
  };

  const handleSearchChange = (event) => {
    updateSearchParams({
      search: event.target.value,
      page: 1,
    });
  };

  const handleStatusChange = (event) => {
    updateSearchParams({
      status: event.target.value,
      page: 1,
    });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || isFetching) {
      return;
    }

    updateSearchParams({
      page: nextPage,
    });
  };

  const handleResetFilters = () => {
    updateSearchParams({
      search: "",
      status: "",
      page: 1,
    });
  };

  const handleViewDetails = (employerId) => {
    setSuccessMessage("");
    setSelectedEmployerId(employerId);
  };

  const handleDialogOpenChange = (open) => {
    if (!open) {
      setSelectedEmployerId(null);
    }
  };

  const handleVerificationSuccess = () => {
    setSelectedEmployerId(null);

    setSuccessMessage("Employer verification updated successfully.");
  };

  return (
    <section className="space-y-6">
      {/* Page Header */}

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Manage Employers</h1>

        <p className="text-sm text-muted-foreground">
          Review and manage employer registrations.
        </p>
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
        >
          <span>{successMessage}</span>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSuccessMessage("")}
          >
            Dismiss
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Employers</CardTitle>

          <CardDescription>
            View registered employers and their verification status.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Search and Filters */}

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={search}
                onChange={handleSearchChange}
                placeholder="Search employers..."
                aria-label="Search employers"
                maxLength={100}
                className="pl-9"
              />
            </div>

            <select
              value={status}
              onChange={handleStatusChange}
              aria-label="Verification status"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm sm:w-44"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <Button
              variant="outline"
              onClick={handleResetFilters}
              disabled={!search && !status}
            >
              Reset
            </Button>
          </div>

          {/* Loading State */}

          {(isLoading || (isFetching && !data)) && (
            <div
              role="status"
              className="flex min-h-48 items-center justify-center gap-2"
            >
              <LoaderCircle className="size-5 animate-spin" />

              <span className="text-sm text-muted-foreground">
                Loading employers...
              </span>
            </div>
          )}

          {/* Error State */}

          {isError && (
            <div
              role="alert"
              className="space-y-3 rounded-lg border border-destructive/30 p-5"
            >
              <p className="text-sm text-destructive">
                {getApiErrorMessage(error, "Unable to fetch employers.")}
              </p>

              <Button
                variant="outline"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Empty State */}

          {!isLoading && !isFetching && !isError && employers.length === 0 && (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2">
              <Building2 className="size-10 text-muted-foreground" />

              <h3 className="font-semibold">No employers found</h3>

              <p className="text-sm text-muted-foreground">
                Try changing your search or filters.
              </p>
            </div>
          )}

          {/* Employer Listing */}

          {!isError && data && employers.length > 0 && (
            <div
              className="overflow-x-auto rounded-lg border"
              aria-busy={isFetching}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employer</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {employers.map((employer) => (
                    <TableRow key={employer.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-medium">
                            {employer.user?.name || "Unknown"}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {employer.user?.email || "Not provided"}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        {(employer.verificationStatus === "approved"
                          ? employer.company?.name
                          : employer.companyInformation?.name) ||
                          "Not provided"}
                      </TableCell>

                      <TableCell>{employer.designation || "—"}</TableCell>

                      <TableCell>
                        <EmployerVerificationBadge
                          status={employer.verificationStatus}
                        />
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(employer.id)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}

          {!isError && pagination && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Total employers: {total}
              </p>

              <div className="flex items-center gap-2">
                {isFetching && (
                  <LoaderCircle className="size-4 animate-spin text-muted-foreground" />
                )}

                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={page <= 1 || isFetching}
                  onClick={() => handlePageChange(page - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <span className="text-sm">
                  Page {page} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => handlePageChange(page + 1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <EmployerDetailsDialog
        employer={selectedEmployer}
        open={Boolean(selectedEmployer)}
        onOpenChange={handleDialogOpenChange}
        onSuccess={handleVerificationSuccess}
      />
    </section>
  );
}
