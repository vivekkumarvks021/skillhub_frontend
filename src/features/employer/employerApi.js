import { baseApi } from "@/services/baseApi";

export const employerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Employer Registration
    registerEmployer: builder.mutation({
      query: (payload) => ({
        url: "/employers/register",
        method: "POST",
        body: payload,
      }),
    }),

    // Get Employer Profile
    getEmployerProfile: builder.query({
      query: () => ({
        url: "/employers/profile",
        method: "GET",
      }),

      transformResponse: (response) => response.data,

      providesTags: ["Employer"],
    }),

    // Update Employer Profile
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
