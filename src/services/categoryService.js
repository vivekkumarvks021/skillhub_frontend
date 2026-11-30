import { api } from "@/api/client";

export async function getAdminCategories({ signal }) {
  const { data } = await api.get("/admin/categories", { signal });
  return data.data.categories;
}

export async function createAdminCategory(name) {
  const { data } = await api.post("/admin/categories", { name });
  return data.data.category;
}
