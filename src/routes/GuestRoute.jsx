import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";

export default function GuestRoute() {
  const location = useLocation();

  const {
    data: user,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCurrentUser();

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p role="status">Checking session...</p>
      </div>
    );
  }

  if (isError && !user) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p role="alert">Unable to verify your session.</p>

        <Button disabled={isFetching} onClick={() => refetch()}>
          {isFetching ? "Retrying..." : "Try again"}
        </Button>
      </div>
    );
  }

  if (user) {
    const from = location.state?.from;

    const isDashboardPath =
      typeof from?.pathname === "string" &&
      (from.pathname === "/dashboard" ||
        from.pathname.startsWith("/dashboard/"));

    const destination = isDashboardPath
      ? {
          pathname: from.pathname,
          search: from.search,
          hash: from.hash,
        }
      : "/dashboard";

    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
