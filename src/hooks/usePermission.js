import { useMemo, useCallback } from "react";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useEmployerVerification } from "@/hooks/useEmployerVerification";

import {
  getUserPermissions,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
} from "@/permissions/permission.utils";

export function usePermission() {
  const {
    data: user,
    isLoading: isUserLoading,
    isError: isUserError,
  } = useCurrentUser();

  const {
    status: verificationStatus,
    isLoading: isVerificationLoading,
    isFetching: isVerificationFetching,
    isError: isVerificationError,
  } = useEmployerVerification();

  const role = user?.role;
  const isEmployer = role === "employer";

  const isLoading = isUserLoading || (isEmployer && isVerificationLoading);

  const isError = isUserError || (isEmployer && isVerificationError);

  const permissions = useMemo(() => {
    if (!role || isUserLoading || isUserError) {
      return [];
    }

    const effectiveVerificationStatus =
      isEmployer &&
      !isVerificationLoading &&
      !isVerificationFetching &&
      !isVerificationError
        ? verificationStatus
        : undefined;

    return getUserPermissions({
      role,
      verificationStatus: effectiveVerificationStatus,
    });
  }, [
    role,
    isEmployer,
    verificationStatus,
    isUserLoading,
    isUserError,
    isVerificationLoading,
    isVerificationFetching,
    isVerificationError,
  ]);

  const can = useCallback(
    (permission) => hasPermission(permissions, permission),
    [permissions],
  );

  const canAll = useCallback(
    (requiredPermissions) =>
      hasAllPermissions(permissions, requiredPermissions),
    [permissions],
  );

  const canAny = useCallback(
    (requiredPermissions) => hasAnyPermission(permissions, requiredPermissions),
    [permissions],
  );

  return {
    role,
    verificationStatus: isEmployer ? verificationStatus : undefined,

    permissions,

    isLoading,
    isError,

    can,
    canAll,
    canAny,
  };
}
