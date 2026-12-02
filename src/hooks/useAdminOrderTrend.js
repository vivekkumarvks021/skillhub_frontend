import { useQuery } from "@tanstack/react-query";
import { getAdminOrderTrend } from "@/services/adminService";

export function useAdminOrderTrend() {
  return useQuery({
    queryKey: ["admin", "analytics", "order-trend"],
    queryFn: ({ signal }) => getAdminOrderTrend({ signal }),
  });
}
