import { api } from "@/api/client";

export async function addCartItem({ productId, quantity = 1 }) {
  const { data } = await api.post("/cart/items", { productId, quantity });
  return data.data.item;
}

export async function getCart({ signal }) {
  const { data } = await api.get("/cart", { signal });
  return data.data;
}

export async function removeCartItem(itemId) {
  await api.delete(`/cart/items/${encodeURIComponent(itemId)}`);
}

export async function updateCartItemQuantity({ itemId, quantity }) {
  const { data } = await api.patch(
    `/cart/items/${encodeURIComponent(itemId)}`,
    {
      quantity,
    },
  );

  return data.data.item;
}
