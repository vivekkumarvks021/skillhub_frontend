import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCartItemQuantity } from "@/services/cartService";

export function useUpdateCartItemQuantity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCartItemQuantity,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
}
