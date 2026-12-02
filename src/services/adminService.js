import { api } from "@/api/client";

export async function getAdminUsers({ page, limit, search, signal }) {
  const { data } = await api.get("/admin/users", {
    params: { page, limit, search },
    signal,
  });

  return data.data;
}

export async function getAdminAnalyticsSummary({ signal }) {
  const { data } = await api.get("/admin/analytics/summary", { signal });
  return data.data;
}

export async function getAdminOrderTrend({ signal }) {
  const { data } = await api.get("/admin/analytics/order-trend", { signal });
  return data.data.days;
}

export async function getAdminTopProducts({ signal }) {
  const { data } = await api.get("/admin/analytics/top-products", { signal });
  return data.data.products;
}
