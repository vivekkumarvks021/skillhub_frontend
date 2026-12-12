import { baseApi } from "@/services/baseApi";

export const employerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    registerEmployer: builder.mutation({
      query: (payload) => ({
        url: "/employers/register",
        method: "POST",
        body: payload,
      }),
    }),

    getEmployerProfile: builder.query({
      query: () => "/employers/profile",

      transformResponse: (response) => response.data,

      providesTags: ["Employer"],
    }),

    updateEmployerProfile: builder.mutation({
      query: (payload) => ({
        url: "/employers/profile",
        method: "PATCH",
        body: payload,
      }),

      invalidatesTags: (result, error) => (error ? [] : ["Employer"]),
    }),
  }),

  overrideExisting: false,
});

export const {
  useRegisterEmployerMutation,
  useGetEmployerProfileQuery,
  useUpdateEmployerProfileMutation,
} = employerApi;
