import { useCurrentUser } from "@/hooks/useCurrentUser";
import { dashboardModules } from "@/config/dashboardModules";
import { hasModulePermission } from "@/utils/permissions";

export function useDashboardModules() {
  const { data: user } = useCurrentUser();

  return dashboardModules.filter((module) => hasModulePermission(user, module));
}
