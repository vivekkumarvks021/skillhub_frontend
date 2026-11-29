import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

async function getCurrentUser() {
  try {
    const { data } = await api.get("/auth/me");
    return data.data.user;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }

    throw error;
  }
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });
}
