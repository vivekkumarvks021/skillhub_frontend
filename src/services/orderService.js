import { api } from "@/api/client";

export async function placeOrder(checkoutKey) {
  const { data } = await api.post("/orders", { checkoutKey });
  return data.data.order;
}

export async function getMyOrders({ page, limit, signal }) {
  const { data } = await api.get("/orders", {
    params: { page, limit },
    signal,
  });

  return data.data;
}

export async function placeBuyNowOrder({ productId, checkoutKey }) {
  const { data } = await api.post("/orders/buy-now", {
    productId,
    checkoutKey,
  });

  return data.data.order;
}
