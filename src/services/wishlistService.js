import { api } from "@/api/client";

export async function getWishlist({ signal }) {
  const { data } = await api.get("/wishlist", { signal });
  return data.data;
}

export async function saveWishlistItem(productId) {
  const { data } = await api.put(
    `/wishlist/items/${encodeURIComponent(productId)}`,
  );
  return data.data.item;
}

export async function removeWishlistItem(itemId) {
  await api.delete(`/wishlist/items/${encodeURIComponent(itemId)}`);
}
