import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.post("/auth/logout"),

    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: ["currentUser"] });
      queryClient.setQueryData(["currentUser"], null);
    },
  });
}
