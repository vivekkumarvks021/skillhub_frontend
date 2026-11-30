import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminCategory,
  getAdminCategories,
} from "@/services/categoryService";

const categoriesKey = ["admin", "categories"];

export function useAdminCategories() {
  return useQuery({
    queryKey: categoriesKey,
    queryFn: ({ signal }) => getAdminCategories({ signal }),
    retry: false,
  });
}

export function useCreateAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoriesKey }),
  });
}
