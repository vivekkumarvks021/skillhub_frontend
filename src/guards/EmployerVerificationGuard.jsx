import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useEmployerVerification } from "@/hooks/useEmployerVerification";

import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

export default function EmployerVerificationGuard({ children }) {
  const {
    isEmployer,
    isApproved,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useEmployerVerification();

  if (!isEmployer) {
    return <Navigate to="/dashboard/forbidden" replace />;
  }

  if (isLoading || isFetching) {
    return (
      <div
        role="status"
        className="flex min-h-48 items-center justify-center gap-2"
      >
        <LoaderCircle className="size-5 animate-spin" />

        <span className="text-sm text-muted-foreground">
          Checking employer verification...
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">
          Unable to verify employer account
        </h2>

        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(error, "Unable to fetch verification status.")}
        </p>

        <Button variant="outline" onClick={() => refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!isApproved) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
