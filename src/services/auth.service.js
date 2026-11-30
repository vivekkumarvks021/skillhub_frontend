import { api } from "@/api/client";

export async function loginUser(credentials) {
  const { data } = await api.post("/auth/login", credentials);

  return data.data.user;
}
