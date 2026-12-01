import { useMutation, useQueryClient } from "@tanstack/react-query";
import { placeOrder } from "@/services/orderService";

export function usePlaceOrder(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: placeOrder,
    retry: false,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      void queryClient.invalidateQueries({ queryKey: ["orders", userId] });
    },
  });
}
