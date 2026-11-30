import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";

export default function ProtectedRoute() {
  const location = useLocation();

  const {
    data: user,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useCurrentUser();

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p role="status">Verifying your session...</p>
      </div>
    );
  }

  if (isError && !user) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p role="alert">Unable to verify your session.</p>

        <Button
          type="button"
          variant="outline"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          {isFetching ? "Retrying..." : "Try Again"}
        </Button>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
