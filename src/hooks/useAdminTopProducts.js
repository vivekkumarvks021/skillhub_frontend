import { useQuery } from "@tanstack/react-query";
import { getAdminTopProducts } from "@/services/adminService";

export function useAdminTopProducts() {
  return useQuery({
    queryKey: ["admin", "analytics", "top-products"],
    queryFn: ({ signal }) => getAdminTopProducts({ signal }),
  });
}
