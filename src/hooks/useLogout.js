import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { baseApi } from "@/services/baseApi";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

export function useLogout() {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => api.post("/auth/logout"),

    onSuccess: async () => {
      // Cancel ongoing React Query requests
      await queryClient.cancelQueries();

      // Clear React Query cache
      queryClient.clear();

      // Clear RTK Query cache
      dispatch(baseApi.util.resetApiState());

      // Redirect to login
      navigate("/login", { replace: true });
    },
  });
}
