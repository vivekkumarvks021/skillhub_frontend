import { useQuery } from "@tanstack/react-query";
import { getCart } from "@/services/cartService";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export function useCart() {
  const { data: user } = useCurrentUser();
  const userId = user?.id ?? user?._id;

  return useQuery({
    queryKey: ["cart", userId],
    queryFn: ({ signal }) => getCart({ signal }),
    enabled: Boolean(userId),
  });
}
