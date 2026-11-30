import { useMutation } from "@tanstack/react-query";
import { signupDeveloper } from "@/services/authService";

export function useSignup() {
  return useMutation({
    mutationFn: signupDeveloper,
    retry: false,
  });
}
