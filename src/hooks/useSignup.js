import { useMutation } from "@tanstack/react-query";
import { signupDeveloper } from "@/services/auth.service";

export function useSignup() {
  return useMutation({
    mutationFn: signupDeveloper,
    retry: false,
  });
}
