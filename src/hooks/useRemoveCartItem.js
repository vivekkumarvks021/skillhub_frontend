import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removeCartItem } from "@/services/cartService";

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
}
