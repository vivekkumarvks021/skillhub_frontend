import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addCartItem } from "@/services/cartService";

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addCartItem,
    retry: false,
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}
