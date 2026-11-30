import { useQuery } from "@tanstack/react-query";
import { getAdminUsers } from "@/services/adminService";

export function useAdminUsers({ page, search }) {
  const limit = 10;

  return useQuery({
    queryKey: ["admin", "users", { page, limit, search }],
    queryFn: ({ signal }) => getAdminUsers({ page, limit, search, signal }),
    retry: false,
  });
}
