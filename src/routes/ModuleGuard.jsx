import { Navigate } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { hasModulePermission } from "@/utils/permissions";
import EmployerVerificationGuard from "../guards/EmployerVerificationGuard";

export default function ModuleGuard({ module, children }) {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return <p>Checking permissions...</p>;
  }

  if (isError) {
    return <p role="alert">Unable to verify permissions.</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!hasModulePermission(user, module)) {
    return <Navigate to="/dashboard/forbidden" replace />;
  }

  if (module.requiresEmployerVerification) {
    return <EmployerVerificationGuard>{children}</EmployerVerificationGuard>;
  }

  return children;
}
