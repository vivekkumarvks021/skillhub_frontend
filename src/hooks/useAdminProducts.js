import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminProduct,
  getAdminProducts,
  updateAdminProduct,
} from "@/services/productService";

const productsKey = ["admin", "products"];

export function useAdminProducts({ page, search }) {
  const limit = 10;

  return useQuery({
    queryKey: [...productsKey, { page, search, limit }],
    queryFn: ({ signal }) => getAdminProducts({ page, search, limit, signal }),
    retry: false,
  });
}

export function useSaveAdminProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }) =>
      id ? updateAdminProduct(id, input) : createAdminProduct(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productsKey }),
  });
}
