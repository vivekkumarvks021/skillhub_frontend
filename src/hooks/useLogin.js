import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

async function loginUser(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data.data.user;
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginUser,
    onSuccess: async (user) => {
      await queryClient.cancelQueries({ queryKey: ["currentUser"] });
      queryClient.setQueryData(["currentUser"], user);
    },
  });
}
