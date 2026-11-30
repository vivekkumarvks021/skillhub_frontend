import { useMutation, useQueryClient } from "@tanstack/react-query";

import { loginUser } from "@/services/auth.service";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginUser,

    onSuccess: async (user) => {
      await queryClient.cancelQueries({
        queryKey: ["currentUser"],
      });

      queryClient.setQueryData(["currentUser"], user);
    },
  });
}
