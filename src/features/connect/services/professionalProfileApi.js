import { baseApi } from "@/services/baseApi";

export const professionalProfileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get own professional profile
    getMyProfessionalProfile: builder.query({
      query: () => "/connect/profile/me",
      transformResponse: (response) => response.data,
      providesTags: ["ProfessionalProfile"],
    }),

    // Create professional profile
    createProfessionalProfile: builder.mutation({
      query: (payload) => ({
        url: "/connect/profile",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Update professional profile
    updateProfessionalProfile: builder.mutation({
      query: (payload) => ({
        url: "/connect/profile/me",
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Get public professional profile
    getPublicProfessionalProfile: builder.query({
      query: (userId) => `/connect/profile/${userId}`,
      transformResponse: (response) => response.data,
      providesTags: ["ProfessionalProfile"],
    }),

    // Add experience
    addExperience: builder.mutation({
      query: (payload) => ({
        url: "/connect/profile/experience",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Update experience
    updateExperience: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/connect/profile/experience/${id}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Delete experience
    deleteExperience: builder.mutation({
      query: (id) => ({
        url: `/connect/profile/experience/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Add education
    addEducation: builder.mutation({
      query: (payload) => ({
        url: "/connect/profile/education",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Update education
    updateEducation: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/connect/profile/education/${id}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Delete education
    deleteEducation: builder.mutation({
      query: (id) => ({
        url: `/connect/profile/education/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),

    // Update skills
    updateSkills: builder.mutation({
      query: (skills) => ({
        url: "/connect/profile/skills",
        method: "PUT",
        body: { skills },
      }),
      invalidatesTags: ["ProfessionalProfile"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetMyProfessionalProfileQuery,
  useCreateProfessionalProfileMutation,
  useUpdateProfessionalProfileMutation,
  useGetPublicProfessionalProfileQuery,

  useAddExperienceMutation,
  useUpdateExperienceMutation,
  useDeleteExperienceMutation,

  useAddEducationMutation,
  useUpdateEducationMutation,
  useDeleteEducationMutation,

  useUpdateSkillsMutation,
} = professionalProfileApi;
