import { api } from "@/api/client";

export async function getAdminProducts({ page, limit, search, signal }) {
  const { data } = await api.get("/admin/products", {
    params: { page, limit, search },
    signal,
  });

  return data.data;
}

export async function createAdminProduct(input) {
  const { data } = await api.post("/admin/products", input);
  return data.data.product;
}

export async function updateAdminProduct(id, changes) {
  const { data } = await api.patch(`/admin/products/${id}`, changes);
  return data.data.product;
}
