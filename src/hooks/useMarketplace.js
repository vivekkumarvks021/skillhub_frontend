import { useQuery } from "@tanstack/react-query";
import {
  getMarketplaceCategories,
  getMarketplaceProducts,
} from "@/services/marketplaceService";

export function useMarketplaceCategories() {
  return useQuery({
    queryKey: ["marketplace", "categories"],
    queryFn: ({ signal }) => getMarketplaceCategories({ signal }),
  });
}

export function useMarketplaceProducts({
  page = 1,
  search = "",
  categoryId = "",
}) {
  const filters = { page, limit: 12, search, categoryId };

  return useQuery({
    queryKey: ["marketplace", "products", filters],
    queryFn: ({ signal }) => getMarketplaceProducts({ ...filters, signal }),
  });
}
