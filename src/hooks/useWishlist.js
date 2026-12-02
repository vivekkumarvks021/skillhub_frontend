import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getWishlist,
  removeWishlistItem,
  saveWishlistItem,
} from "@/services/wishlistService";

function wishlistKey(userId) {
  return ["wishlist", userId];
}

export function useWishlist(userId) {
  return useQuery({
    queryKey: wishlistKey(userId),
    queryFn: ({ signal }) => getWishlist({ signal }),
    enabled: Boolean(userId),
  });
}

export function useWishlistActions(userId) {
  const queryClient = useQueryClient();

  function refreshWishlist() {
    return queryClient.invalidateQueries({ queryKey: wishlistKey(userId) });
  }

  const save = useMutation({
    mutationFn: saveWishlistItem,
    onSuccess: refreshWishlist,
  });

  const remove = useMutation({
    mutationFn: removeWishlistItem,
    onSuccess: refreshWishlist,
  });

  return { save, remove };
}
