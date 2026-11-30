import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMyProfile } from "@/services/profile.service";

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: async (updatedUser) => {
      await queryClient.cancelQueries({ queryKey: ["currentUser"] });
      queryClient.setQueryData(["currentUser"], updatedUser);
    },
  });
}
