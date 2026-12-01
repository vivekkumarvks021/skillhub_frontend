import { api } from "@/api/client";

export async function getMarketplaceCategories({ signal }) {
  const { data } = await api.get("/marketplace/categories", { signal });
  return data.data.categories;
}

export async function getMarketplaceProducts({
  page,
  limit,
  search,
  categoryId,
  signal,
}) {
  const params = { page, limit };

  if (search) params.search = search;
  if (categoryId) params.categoryId = categoryId;

  const { data } = await api.get("/marketplace/products", { params, signal });
  return data.data;
}

export async function getMarketplaceProduct({ productId, signal }) {
  const response = await api.get(
    `/marketplace/products/${encodeURIComponent(productId)}`,
    { signal },
  );

  return response.data.data.product;
}
