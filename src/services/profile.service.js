// src/services/profileService.js
import { api } from "@/api/client";

export async function updateMyProfile({ name }) {
  const { data } = await api.patch("/profile/me", { name });
  return data.data.user;
}
