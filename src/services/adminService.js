import { api } from "@/api/client";

export async function getAdminUsers({ page, limit, search, signal }) {
  const { data } = await api.get("/admin/users", {
    params: { page, limit, search },
    signal,
  });

  return data.data;
}
