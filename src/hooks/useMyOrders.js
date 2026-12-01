import { useQuery } from "@tanstack/react-query";
import { getMyOrders } from "@/services/orderService";

export function useMyOrders(userId, page, limit = 10) {
  return useQuery({
    queryKey: ["orders", userId, page, limit],
    queryFn: ({ signal }) => getMyOrders({ page, limit, signal }),
    enabled: Boolean(userId),
  });
}
