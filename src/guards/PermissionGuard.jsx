import { usePermission } from "@/hooks/usePermission";

export default function PermissionGuard({
  permission,
  permissions = [],
  mode = "all",
  fallback = null,
  loadingFallback = null,
  children,
}) {
  const { can, canAll, canAny, isLoading } = usePermission();

  if (isLoading) {
    return loadingFallback;
  }

  let isAllowed = false;

  if (permission) {
    isAllowed = can(permission);
  } else if (permissions.length > 0) {
    isAllowed = mode === "any" ? canAny(permissions) : canAll(permissions);
  }

  return isAllowed ? children : fallback;
}
