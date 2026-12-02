import { useQuery } from "@tanstack/react-query";
import { getAdminAnalyticsSummary } from "@/services/adminService";

export function useAdminAnalyticsSummary() {
  return useQuery({
    queryKey: ["admin", "analytics", "summary"],
    queryFn: ({ signal }) => getAdminAnalyticsSummary({ signal }),
  });
}
