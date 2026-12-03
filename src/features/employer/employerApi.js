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
      query: () => ({
        url: "/employers/profile",
        method: "GET",
      }),

      transformResponse: (response) => response.data,

      providesTags: ["Employer"],
    }),
  }),

  overrideExisting: false,
});

export const { useRegisterEmployerMutation, useGetEmployerProfileQuery } =
  employerApi;
