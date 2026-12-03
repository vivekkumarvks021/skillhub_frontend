import { baseApi } from "@/services/baseApi";

export const adminEmployerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminEmployers: builder.query({
      query: ({ page = 1, limit = 10, search = "", status = "" } = {}) => ({
        url: "/admin/employers",
        method: "GET",

        params: {
          page,
          limit,
          ...(search.trim() && {
            search: search.trim(),
          }),
          ...(status && { status }),
        },
      }),

      transformResponse: (response) => response.data,

      providesTags: ["AdminEmployers"],
    }),

    updateEmployerVerification: builder.mutation({
      query: ({ employerId, ...payload }) => ({
        url: `/admin/employers/${employerId}/verification`,
        method: "PATCH",
        body: payload,
      }),

      invalidatesTags: (result, error) =>
        !error || error.status === 409 ? ["AdminEmployers"] : [],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAdminEmployersQuery,
  useUpdateEmployerVerificationMutation,
} = adminEmployerApi;
