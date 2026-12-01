import { useQuery } from "@tanstack/react-query";
import { getMarketplaceProduct } from "@/services/marketplaceService";

export function useMarketplaceProduct(productId) {
  return useQuery({
    queryKey: ["marketplace", "product", productId],
    queryFn: ({ signal }) => getMarketplaceProduct({ productId, signal }),
    enabled: Boolean(productId),
    retry: (failureCount, error) => {
      const status = error.response?.status;
      if (status >= 400 && status < 500) return false;
      return failureCount < 2;
    },
  });
}
